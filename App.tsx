import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  ScrollView,
  Image,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ActivityIndicator,
  Alert,
  Modal,
} from "react-native";

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut,
  User,
} from "firebase/auth";

import {
  doc,
  setDoc,
  serverTimestamp,
  collection,
  addDoc,
  getDocs,
  getDoc,
  query,
  where,
  updateDoc,
} from "firebase/firestore";

import { auth, db } from "./firebaseConfig";

// PRODUCT DATA - 50 PRODUCTS
const products = [
  { id: 1, name: "AquaPure RO+UV", price: 12999, wholesalePrice: 10999, category: "Purifiers", description: "Advanced RO and UV water purification system for clean and safe drinking water.", image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600" },
  { id: 2, name: "Smart Water Dispenser", price: 5999, wholesalePrice: 4999, category: "Dispensers", description: "Smart water dispenser with a modern design and easy water dispensing.", image: "https://images.unsplash.com/photo-1548839140-29a749e1cf4d?w=600" },
  { id: 3, name: "Premium Water Filter", price: 2499, wholesalePrice: 1999, category: "Filters", description: "Premium water filter designed to improve water quality and taste.", image: "https://images.unsplash.com/photo-1523362628745-0c100150b504?w=600" },
  { id: 4, name: "RO Booster Pump", price: 1899, wholesalePrice: 1499, category: "Pumps", description: "High-performance booster pump suitable for RO water purification systems.", image: "https://images.unsplash.com/photo-1601004890684-d8cbf643f5f2?w=600" },
  { id: 5, name: "AquaPure RO+UF", price: 10999, wholesalePrice: 9299, category: "Purifiers", description: "RO and UF purification for everyday household drinking water.", image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600" },
  { id: 6, name: "AquaPure UV Shield", price: 8999, wholesalePrice: 7599, category: "Purifiers", description: "UV purification system for treated municipal water supplies.", image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600" },
  { id: 7, name: "AquaPure Copper RO", price: 14999, wholesalePrice: 12799, category: "Purifiers", description: "RO purifier with copper-infused water feature.", image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600" },
  { id: 8, name: "AquaPure Alkaline RO", price: 16999, wholesalePrice: 14499, category: "Purifiers", description: "Multi-stage purifier with alkaline mineral enhancement.", image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600" },
  { id: 9, name: "AquaPure Compact RO", price: 9999, wholesalePrice: 8499, category: "Purifiers", description: "Space-saving RO purifier for compact kitchens.", image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600" },
  { id: 10, name: "AquaPure Hot & Cold RO", price: 21999, wholesalePrice: 18799, category: "Purifiers", description: "Water purifier with hot and cold water dispensing.", image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600" },
  { id: 11, name: "AquaPure Stainless Steel RO", price: 18999, wholesalePrice: 16199, category: "Purifiers", description: "Durable stainless-steel storage purifier.", image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600" },
  { id: 12, name: "AquaPure Gravity Purifier", price: 3499, wholesalePrice: 2999, category: "Purifiers", description: "Non-electric gravity water purifier for home use.", image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600" },
  { id: 13, name: "AquaPure Tabletop Purifier", price: 6999, wholesalePrice: 5999, category: "Purifiers", description: "Compact tabletop purifier for small families.", image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600" },
  { id: 14, name: "AquaPure Commercial RO 25L", price: 28999, wholesalePrice: 24699, category: "Purifiers", description: "High-capacity RO purifier for offices and shops.", image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600" },
  { id: 15, name: "AquaPure Commercial RO 50L", price: 42999, wholesalePrice: 36599, category: "Purifiers", description: "Commercial water purification system with larger capacity.", image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600" },
  { id: 16, name: "Hot Water Dispenser", price: 4499, wholesalePrice: 3799, category: "Dispensers", description: "Quick hot-water dispenser for home and office use.", image: "https://images.unsplash.com/photo-1548839140-29a749e1cf4d?w=600" },
  { id: 17, name: "Cold Water Dispenser", price: 5499, wholesalePrice: 4699, category: "Dispensers", description: "Compact cold-water dispenser for convenient hydration.", image: "https://images.unsplash.com/photo-1548839140-29a749e1cf4d?w=600" },
  { id: 18, name: "Bottom Load Dispenser", price: 8999, wholesalePrice: 7699, category: "Dispensers", description: "Bottom-load water dispenser for easy bottle replacement.", image: "https://images.unsplash.com/photo-1548839140-29a749e1cf4d?w=600" },
  { id: 19, name: "Tabletop Water Dispenser", price: 2999, wholesalePrice: 2499, category: "Dispensers", description: "Small tabletop dispenser for homes and workspaces.", image: "https://images.unsplash.com/photo-1548839140-29a749e1cf4d?w=600" },
  { id: 20, name: "Floor Standing Dispenser", price: 7499, wholesalePrice: 6399, category: "Dispensers", description: "Floor-standing dispenser with a sturdy modern body.", image: "https://images.unsplash.com/photo-1548839140-29a749e1cf4d?w=600" },
  { id: 21, name: "3-Tap Water Dispenser", price: 9999, wholesalePrice: 8499, category: "Dispensers", description: "Dispenser offering hot, normal and cold water options.", image: "https://images.unsplash.com/photo-1548839140-29a749e1cf4d?w=600" },
  { id: 22, name: "Child Safe Hot Dispenser", price: 6499, wholesalePrice: 5499, category: "Dispensers", description: "Hot-water dispenser with a child-safety feature.", image: "https://images.unsplash.com/photo-1548839140-29a749e1cf4d?w=600" },
  { id: 23, name: "Office Water Dispenser", price: 11999, wholesalePrice: 10199, category: "Dispensers", description: "High-use dispenser designed for office environments.", image: "https://images.unsplash.com/photo-1548839140-29a749e1cf4d?w=600" },
  { id: 24, name: "Sediment Filter", price: 399, wholesalePrice: 299, category: "Filters", description: "Replacement sediment cartridge for compatible purifier systems.", image: "https://images.unsplash.com/photo-1523362628745-0c100150b504?w=600" },
  { id: 25, name: "Activated Carbon Filter", price: 599, wholesalePrice: 449, category: "Filters", description: "Carbon cartridge helps reduce chlorine taste and odour.", image: "https://images.unsplash.com/photo-1523362628745-0c100150b504?w=600" },
  { id: 26, name: "RO Membrane 75 GPD", price: 1499, wholesalePrice: 1249, category: "Filters", description: "Replacement RO membrane for compatible purifier models.", image: "https://images.unsplash.com/photo-1523362628745-0c100150b504?w=600" },
  { id: 27, name: "RO Membrane 100 GPD", price: 1899, wholesalePrice: 1599, category: "Filters", description: "Higher-capacity replacement RO membrane.", image: "https://images.unsplash.com/photo-1523362628745-0c100150b504?w=600" },
  { id: 28, name: "UF Membrane", price: 899, wholesalePrice: 749, category: "Filters", description: "UF membrane replacement component.", image: "https://images.unsplash.com/photo-1523362628745-0c100150b504?w=600" },
  { id: 29, name: "Mineral Cartridge", price: 799, wholesalePrice: 649, category: "Filters", description: "Adds mineral support to compatible purifier systems.", image: "https://images.unsplash.com/photo-1523362628745-0c100150b504?w=600" },
  { id: 30, name: "Alkaline Cartridge", price: 999, wholesalePrice: 849, category: "Filters", description: "Alkaline enhancement cartridge for compatible models.", image: "https://images.unsplash.com/photo-1523362628745-0c100150b504?w=600" },
  { id: 31, name: "Post Carbon Filter", price: 499, wholesalePrice: 399, category: "Filters", description: "Post-carbon filter for improved water taste.", image: "https://images.unsplash.com/photo-1523362628745-0c100150b504?w=600" },
  { id: 32, name: "Inline Pre Filter", price: 699, wholesalePrice: 549, category: "Filters", description: "Inline pre-filter for purifier inlet protection.", image: "https://images.unsplash.com/photo-1523362628745-0c100150b504?w=600" },
  { id: 33, name: "UV Lamp", price: 1199, wholesalePrice: 999, category: "Filters", description: "Replacement UV lamp for compatible purifier units.", image: "https://images.unsplash.com/photo-1523362628745-0c100150b504?w=600" },
  { id: 34, name: "Filter Housing Set", price: 899, wholesalePrice: 749, category: "Filters", description: "Replacement filter housing set.", image: "https://images.unsplash.com/photo-1523362628745-0c100150b504?w=600" },
  { id: 35, name: "RO Booster Pump 100 GPD", price: 2199, wholesalePrice: 1849, category: "Pumps", description: "Booster pump for compatible 100 GPD RO systems.", image: "https://images.unsplash.com/photo-1601004890684-d8cbf643f5f2?w=600" },
  { id: 36, name: "RO Booster Pump 75 GPD", price: 1799, wholesalePrice: 1499, category: "Pumps", description: "Booster pump for compatible 75 GPD RO systems.", image: "https://images.unsplash.com/photo-1601004890684-d8cbf643f5f2?w=600" },
  { id: 37, name: "RO Pressure Pump", price: 2499, wholesalePrice: 2149, category: "Pumps", description: "Pressure pump designed for domestic RO applications.", image: "https://images.unsplash.com/photo-1601004890684-d8cbf643f5f2?w=600" },
  { id: 38, name: "Diaphragm Pump", price: 1999, wholesalePrice: 1699, category: "Pumps", description: "Diaphragm pump replacement for compatible water purifiers.", image: "https://images.unsplash.com/photo-1601004890684-d8cbf643f5f2?w=600" },
  { id: 39, name: "Pump Adapter 24V", price: 799, wholesalePrice: 649, category: "Pumps", description: "24V power adapter for compatible RO pump systems.", image: "https://images.unsplash.com/photo-1601004890684-d8cbf643f5f2?w=600" },
  { id: 40, name: "Pump Head Assembly", price: 999, wholesalePrice: 849, category: "Pumps", description: "Replacement pump head assembly for compatible units.", image: "https://images.unsplash.com/photo-1601004890684-d8cbf643f5f2?w=600" },
  { id: 41, name: "Auto Shut Off Valve", price: 349, wholesalePrice: 279, category: "Accessories", description: "Automatic shut-off valve for RO purifier systems.", image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600" },
  { id: 42, name: "Float Valve", price: 249, wholesalePrice: 199, category: "Accessories", description: "Float valve for purifier storage tanks.", image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600" },
  { id: 43, name: "RO Faucet", price: 499, wholesalePrice: 399, category: "Accessories", description: "Replacement drinking-water faucet.", image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600" },
  { id: 44, name: "Water Pipe 1/4 inch", price: 299, wholesalePrice: 229, category: "Accessories", description: "Food-grade replacement tubing for compatible systems.", image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600" },
  { id: 45, name: "TDS Meter", price: 599, wholesalePrice: 479, category: "Accessories", description: "Handheld meter for checking water TDS levels.", image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600" },
  { id: 46, name: "Leak Detector", price: 899, wholesalePrice: 749, category: "Accessories", description: "Water leakage alert accessory for purifier installations.", image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600" },
  { id: 47, name: "Storage Tank 8L", price: 1499, wholesalePrice: 1249, category: "Accessories", description: "Replacement storage tank for compatible purifier systems.", image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600" },
  { id: 48, name: "Storage Tank 12L", price: 1899, wholesalePrice: 1599, category: "Accessories", description: "Larger replacement storage tank for compatible purifiers.", image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600" },
  { id: 49, name: "Installation Kit", price: 699, wholesalePrice: 549, category: "Accessories", description: "Basic installation accessories for water purifier setup.", image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600" },
  { id: 50, name: "Water Dispenser Bottle 20L", price: 399, wholesalePrice: 329, category: "Accessories", description: "Reusable 20-litre water dispenser bottle.", image: "https://images.unsplash.com/photo-1548839140-29a749e1cf4d?w=600" },
];

type Product = (typeof products)[number];

type CartItem = {
  product: Product;
  quantity: number;
};

type OrderStatus = "pending" | "shipped" | "delivered";

type ServiceStatus =
  | "pending"
  | "approved"
  | "scheduled"
  | "completed"
  | "rejected";

type ServiceBooking = {
  id: string;
  userId: string;
  customerEmail: string;
  customerName: string;
  mobileNumber: string;
  productId: number;
  productName: string;
  serviceType: string;
  preferredDate: string;
  address: string;
  notes: string;
  status: ServiceStatus;
  createdAt?: any;
};

// THEME PALETTES
const lightColors = {
  bg: "#F4F8FB",
  card: "#FFFFFF",
  text: "#1A2B3C",
  subText: "#5C6F82",
  border: "#DCE5EF",
  inputBg: "#F7FAFC",
  primary: "#087ECA",
  success: "#16834A",
  danger: "#C62828",
  selectedBg: "#EAF5FF",
};

const darkColors = {
  bg: "#0F172A",
  card: "#1E293B",
  text: "#F8FAFC",
  subText: "#94A3B8",
  border: "#334155",
  inputBg: "#0F172A",
  primary: "#38BDF8",
  success: "#22C55E",
  danger: "#EF4444",
  selectedBg: "#0C4A6E",
};

// AUTHENTICATION SCREEN
function AuthScreen() {
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [accountType, setAccountType] = useState<"customer" | "dealer">("customer");
  const [loading, setLoading] = useState(false);

  const handleAuthentication = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert("Error", "Please enter email and password.");
      return;
    }

    if (!isLogin && !name.trim()) {
      Alert.alert("Error", "Please enter your name.");
      return;
    }

    if (!isLogin && password.length < 6) {
      Alert.alert("Error", "Password must contain at least 6 characters.");
      return;
    }

    try {
      setLoading(true);

      if (isLogin) {
        await signInWithEmailAndPassword(auth, email.trim(), password);
      } else {
        const userCredential = await createUserWithEmailAndPassword(
          auth,
          email.trim(),
          password
        );

        await setDoc(doc(db, "users", userCredential.user.uid), {
          uid: userCredential.user.uid,
          name: name.trim(),
          email: email.trim(),
          role: accountType,
          ...(accountType === "dealer" ? { dealerStatus: "pending" } : {}),
          createdAt: serverTimestamp(),
        });

        Alert.alert(
          "Registration Successful",
          accountType === "dealer"
            ? "Your dealer application has been submitted. Please wait for admin approval before logging in."
            : "Your customer account has been created successfully!"
        );
      }
    } catch (error: any) {
      Alert.alert("Authentication Error", error.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.authContainer}>
      <View style={styles.authCard}>
        <Text style={styles.logo}>AquaPure</Text>
        <Text style={styles.tagline}>Pure Water. Healthy Life.</Text>

        <Text style={styles.authTitle}>{isLogin ? "Welcome Back!" : "Create Account"}</Text>

        {!isLogin && (
          <>
            <TextInput
              style={styles.input}
              placeholder="Full Name"
              value={name}
              onChangeText={setName}
            />
            <Text style={styles.formLabel}>Choose Account Type</Text>
            <View style={styles.accountTypeRow}>
              <TouchableOpacity
                style={[styles.accountTypeButton, accountType === "customer" && styles.accountTypeSelected]}
                onPress={() => setAccountType("customer")}
              >
                <Text style={[styles.accountTypeText, accountType === "customer" && styles.accountTypeTextSelected]}>
                  Customer
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.accountTypeButton, accountType === "dealer" && styles.accountTypeSelected]}
                onPress={() => setAccountType("dealer")}
              >
                <Text style={[styles.accountTypeText, accountType === "dealer" && styles.accountTypeTextSelected]}>
                  Dealer
                </Text>
              </TouchableOpacity>
            </View>
            {accountType === "dealer" && (
              <Text style={styles.dealerHint}>
                Dealer accounts require admin approval before access is granted.
              </Text>
            )}
          </>
        )}

        <TextInput
          style={styles.input}
          placeholder="Email Address"
          keyboardType="email-address"
          autoCapitalize="none"
          value={email}
          onChangeText={setEmail}
        />

        <TextInput
          style={styles.input}
          placeholder="Password"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        <TouchableOpacity style={styles.primaryButton} onPress={handleAuthentication} disabled={loading}>
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>{isLogin ? "Login" : "Register"}</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity onPress={() => setIsLogin(!isLogin)} style={styles.switchButton}>
          <Text style={styles.switchText}>
            {isLogin ? "Don't have an account? Register" : "Already have an account? Login"}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

// ORDER TRACKING COMPONENT
function OrderTracker({ status, colors }: { status: string; colors: typeof lightColors }) {
  const steps = ["pending", "shipped", "delivered"];
  const currentStep = steps.indexOf(String(status || "pending").toLowerCase());
  const activeStep = currentStep === -1 ? 0 : currentStep;

  return (
    <View style={styles.trackerContainer}>
      <Text style={[styles.trackerTitle, { color: colors.text }]}>Delivery Progress</Text>
      <View style={styles.trackerRow}>
        {steps.map((step, index) => {
          const completed = index <= activeStep;
          return (
            <React.Fragment key={step}>
              <View style={styles.trackerStep}>
                <View
                  style={[
                    styles.trackerCircle,
                    completed && styles.trackerCircleCompleted,
                  ]}
                >
                  <Text style={styles.trackerCheck}>{completed ? "✓" : String(index + 1)}</Text>
                </View>
                <Text
                  style={[
                    styles.trackerLabel,
                    { color: colors.subText },
                    completed && styles.trackerLabelCompleted,
                  ]}
                >
                  {step.charAt(0).toUpperCase() + step.slice(1)}
                </Text>
              </View>
              {index < steps.length - 1 && (
                <View
                  style={[
                    styles.trackerLine,
                    { backgroundColor: colors.border },
                    index < activeStep && styles.trackerLineCompleted,
                  ]}
                />
              )}
            </React.Fragment>
          );
        })}
      </View>
    </View>
  );
}

// MAIN SHOP SCREEN
function ShopApp({ user }: { user: User }) {
  // DARK MODE STATE
  const [darkMode, setDarkMode] = useState(false);
  const colors = darkMode ? darkColors : lightColors;

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // PRODUCT IMAGE ZOOM STATES
  const [imageZoomVisible, setImageZoomVisible] = useState(false);
  const [zoomScale, setZoomScale] = useState(1);

  const [showCart, setShowCart] = useState(false);
  const [placingOrder, setPlacingOrder] = useState(false);

  // USER ROLE
  const [userRole, setUserRole] = useState("customer");
  const [loadingRole, setLoadingRole] = useState(true);
  const [dealerStatus, setDealerStatus] = useState("approved");

  // CUSTOMER PROFILE STATES
  const [showProfile, setShowProfile] = useState(false);
  const [profileName, setProfileName] = useState("");
  const [profilePhone, setProfilePhone] = useState("");
  const [profileAddress, setProfileAddress] = useState("");
  const [profileCity, setProfileCity] = useState("");
  const [profileState, setProfileState] = useState("");
  const [profilePincode, setProfilePincode] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  // MY ORDERS STATES
  const [showOrders, setShowOrders] = useState(false);
  const [orders, setOrders] = useState<any[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

  // ADMIN DASHBOARD STATES
  const [showAdminDashboard, setShowAdminDashboard] = useState(false);
  const [allOrders, setAllOrders] = useState<any[]>([]);
  const [loadingAdminOrders, setLoadingAdminOrders] = useState(false);
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);
  const [dealerAccounts, setDealerAccounts] = useState<any[]>([]);
  const [loadingDealers, setLoadingDealers] = useState(false);
  const [updatingDealerId, setUpdatingDealerId] = useState<string | null>(null);

  // SERVICE BOOKING STATES
  const [showServiceBooking, setShowServiceBooking] = useState(false);
  const [showMyServices, setShowMyServices] = useState(false);
  const [serviceBookings, setServiceBookings] = useState<ServiceBooking[]>([]);
  const [allServiceBookings, setAllServiceBookings] = useState<ServiceBooking[]>([]);
  const [loadingServices, setLoadingServices] = useState(false);
  const [loadingAdminServices, setLoadingAdminServices] = useState(false);
  const [bookingService, setBookingService] = useState(false);
  const [selectedServiceProduct, setSelectedServiceProduct] = useState<Product | null>(null);
  const [serviceType, setServiceType] = useState("Installation");
  const [preferredDate, setPreferredDate] = useState("");
  const [serviceMobile, setServiceMobile] = useState("");
  const [serviceCustomerName, setServiceCustomerName] = useState("");
  const [serviceAddress, setServiceAddress] = useState("");
  const [serviceNotes, setServiceNotes] = useState("");
  const [updatingServiceId, setUpdatingServiceId] = useState<string | null>(null);

  // DELIVERY ADDRESS STATES
  const [showCheckout, setShowCheckout] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [pincode, setPincode] = useState("");

  const categories = ["All", "Purifiers", "Dispensers", "Filters", "Pumps", "Accessories"];

  const getProductPrice = (product: Product) =>
    userRole === "dealer" ? product.wholesalePrice : product.price;

  // FETCH CURRENT USER ROLE & PROFILE
  useEffect(() => {
    const fetchUserRole = async () => {
      try {
        setLoadingRole(true);
        const userDoc = await getDoc(doc(db, "users", user.uid));

        if (userDoc.exists()) {
          const userData = userDoc.data();
          setUserRole(userData.role || "customer");
          setDealerStatus(userData.dealerStatus || "approved");
          setProfileName(userData.name || "");
          setProfilePhone(userData.phone || "");
          setProfileAddress(userData.address || "");
          setProfileCity(userData.city || "");
          setProfileState(userData.state || "");
          setProfilePincode(userData.pincode || "");
        } else {
          setUserRole("customer");
          setDealerStatus("approved");
        }
      } catch (error: any) {
        Alert.alert("Role Loading Error", error.message || "Unable to check user role.");
        setUserRole("customer");
      } finally {
        setLoadingRole(false);
      }
    };

    fetchUserRole();
  }, [user.uid]);

  // SAVE CUSTOMER PROFILE
  const saveProfile = async () => {
    if (!profileName.trim()) {
      Alert.alert("Invalid Name", "Please enter your full name.");
      return;
    }
    if (profilePhone.trim() && !/^\d{10}$/.test(profilePhone.trim())) {
      Alert.alert("Invalid Mobile", "Enter a valid 10-digit mobile number.");
      return;
    }
    if (profilePincode.trim() && !/^\d{6}$/.test(profilePincode.trim())) {
      Alert.alert("Invalid PIN Code", "Enter a valid 6-digit PIN code.");
      return;
    }

    try {
      setSavingProfile(true);
      await setDoc(
        doc(db, "users", user.uid),
        {
          name: profileName.trim(),
          phone: profilePhone.trim(),
          address: profileAddress.trim(),
          city: profileCity.trim(),
          state: profileState.trim(),
          pincode: profilePincode.trim(),
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
      Alert.alert("Profile Saved", "Your customer profile has been updated.");
    } catch (error: any) {
      Alert.alert("Save Failed", error.message || "Unable to save profile.");
    } finally {
      setSavingProfile(false);
    }
  };

  // FILTER PRODUCTS
  const filteredProducts = products.filter((product) => {
    const matchesSearch = product.name.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = selectedCategory === "All" || product.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // CART HANDLERS
  const addToCart = (product: Product) => {
    setCart((previousCart) => {
      const existingItem = previousCart.find((item) => item.product.id === product.id);
      if (existingItem) {
        return previousCart.map((item) =>
          item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...previousCart, { product, quantity: 1 }];
    });
    Alert.alert("Success", "Product added to cart!");
  };

  const increaseQuantity = (productId: number) => {
    setCart((previousCart) =>
      previousCart.map((item) =>
        item.product.id === productId ? { ...item, quantity: item.quantity + 1 } : item
      )
    );
  };

  const decreaseQuantity = (productId: number) => {
    setCart((previousCart) =>
      previousCart
        .map((item) =>
          item.product.id === productId ? { ...item, quantity: item.quantity - 1 } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeFromCart = (productId: number) => {
    setCart((previousCart) => previousCart.filter((item) => item.product.id !== productId));
  };

  const cartTotal = cart.reduce(
    (total, item) => total + getProductPrice(item.product) * item.quantity,
    0
  );
  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);

  // PLACE ORDER
  const placeOrder = async () => {
    if (cart.length === 0) {
      Alert.alert("Empty Cart", "Please add products first.");
      return;
    }

    if (
      !customerName.trim() ||
      !mobileNumber.trim() ||
      !deliveryAddress.trim() ||
      !city.trim() ||
      !state.trim() ||
      !/^\d{6}$/.test(pincode.trim()) ||
      !/^\d{10}$/.test(mobileNumber.trim())
    ) {
      Alert.alert(
        "Invalid Details",
        "Please enter all delivery details correctly. Mobile number must have 10 digits and PIN code must have 6 digits."
      );
      return;
    }

    if (userRole === "dealer" && cart.some((item) => item.quantity < 5)) {
      Alert.alert(
        "Bulk Order Minimum",
        "Dealer orders require at least 5 units of each selected product."
      );
      return;
    }

    if (placingOrder) return;

    try {
      setPlacingOrder(true);
      const orderItems = cart.map((item) => ({
        productId: item.product.id,
        productName: item.product.name,
        price: getProductPrice(item.product),
        quantity: item.quantity,
        subtotal: getProductPrice(item.product) * item.quantity,
      }));

      const orderRef = await addDoc(collection(db, "orders"), {
        userId: user.uid,
        customerEmail: user.email,
        customerName: customerName.trim(),
        mobileNumber: mobileNumber.trim(),
        deliveryAddress: deliveryAddress.trim(),
        city: city.trim(),
        state: state.trim(),
        pincode: pincode.trim(),
        items: orderItems,
        totalAmount: cartTotal,
        accountRole: userRole,
        orderType: userRole === "dealer" ? "wholesale" : "retail",
        status: "pending",
        paymentStatus: "not_paid",
        createdAt: serverTimestamp(),
      });

      setCart([]);
      setShowCheckout(false);
      setShowCart(false);
      setCustomerName("");
      setMobileNumber("");
      setDeliveryAddress("");
      setCity("");
      setState("");
      setPincode("");

      Alert.alert("Order Successful!", `Your order has been placed.\nOrder ID: ${orderRef.id}`);
    } catch (error: any) {
      Alert.alert("Order Failed", error.message || "Unable to place your order.");
    } finally {
      setPlacingOrder(false);
    }
  };

  // CREATE SERVICE BOOKING
  const createServiceBooking = async () => {
    if (!selectedServiceProduct) {
      Alert.alert("Select Product", "Please select a product.");
      return;
    }

    if (
      !serviceCustomerName.trim() ||
      !preferredDate.trim() ||
      !serviceMobile.trim() ||
      !serviceAddress.trim()
    ) {
      Alert.alert("Missing Details", "Please enter your name, service date, mobile number and address.");
      return;
    }

    if (!/^\d{10}$/.test(serviceMobile.trim())) {
      Alert.alert("Invalid Mobile", "Enter a valid 10-digit mobile number.");
      return;
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(preferredDate.trim())) {
      Alert.alert("Invalid Date", "Enter the date in YYYY-MM-DD format.");
      return;
    }

    const [y, m, d] = preferredDate.trim().split("-").map(Number);
    const dateCheck = new Date(y, m - 1, d);
    if (dateCheck.getFullYear() !== y || dateCheck.getMonth() !== m - 1 || dateCheck.getDate() !== d) {
      Alert.alert("Invalid Date", "Please enter a valid calendar date.");
      return;
    }
    if (dateCheck < new Date(new Date().toDateString())) {
      Alert.alert("Invalid Date", "Please select today or a future date.");
      return;
    }

    try {
      setBookingService(true);
      const bookingRef = await addDoc(collection(db, "serviceBookings"), {
        userId: user.uid,
        customerEmail: user.email || "",
        customerName: serviceCustomerName.trim(),
        mobileNumber: serviceMobile.trim(),
        productId: selectedServiceProduct.id,
        productName: selectedServiceProduct.name,
        serviceType,
        preferredDate: preferredDate.trim(),
        address: serviceAddress.trim(),
        notes: serviceNotes.trim(),
        status: "pending",
        createdAt: serverTimestamp(),
      });

      Alert.alert("Booking Successful", `Your service request has been submitted.\nBooking ID: ${bookingRef.id}`);
      setSelectedServiceProduct(null);
      setServiceCustomerName("");
      setPreferredDate("");
      setServiceMobile("");
      setServiceAddress("");
      setServiceNotes("");
      setServiceType("Installation");
      setShowServiceBooking(false);
    } catch (error: any) {
      Alert.alert("Booking Failed", error.message || "Unable to submit your service booking.");
    } finally {
      setBookingService(false);
    }
  };

  // FETCHERS & ADMIN ACTIONS
  const fetchMyOrders = async () => {
    try {
      setLoadingOrders(true);
      const q = query(collection(db, "orders"), where("userId", "==", user.uid));
      const snapshot = await getDocs(q);
      setOrders(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
    } catch (error: any) {
      Alert.alert("Error", error.message || "Failed to fetch orders.");
    } finally {
      setLoadingOrders(false);
    }
  };

  const fetchMyServices = async () => {
    try {
      setLoadingServices(true);
      const q = query(collection(db, "serviceBookings"), where("userId", "==", user.uid));
      const snapshot = await getDocs(q);
      setServiceBookings(snapshot.docs.map((d) => ({ id: d.id, ...d.data() } as ServiceBooking)));
    } catch (error: any) {
      Alert.alert("Error", error.message || "Failed to fetch services.");
    } finally {
      setLoadingServices(false);
    }
  };

  const fetchAllOrders = async () => {
    try {
      setLoadingAdminOrders(true);
      const snapshot = await getDocs(collection(db, "orders"));
      setAllOrders(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
    } catch (error: any) {
      Alert.alert("Error", error.message || "Failed to load orders.");
    } finally {
      setLoadingAdminOrders(false);
    }
  };

  const updateOrderStatus = async (orderId: string, status: OrderStatus) => {
    try {
      setUpdatingOrderId(orderId);
      await updateDoc(doc(db, "orders", orderId), { status });
      setAllOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
    } catch (error: any) {
      Alert.alert("Error", error.message || "Failed to update order status.");
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const fetchDealerAccounts = async () => {
    try {
      setLoadingDealers(true);
      const q = query(collection(db, "users"), where("role", "==", "dealer"));
      const snapshot = await getDocs(q);
      setDealerAccounts(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
    } catch (error: any) {
      Alert.alert("Error", error.message || "Failed to load dealers.");
    } finally {
      setLoadingDealers(false);
    }
  };

  const updateDealerStatus = async (dealerId: string, statusValue: string) => {
    try {
      setUpdatingDealerId(dealerId);
      await updateDoc(doc(db, "users", dealerId), { dealerStatus: statusValue });
      setDealerAccounts((prev) =>
        prev.map((d) => (d.id === dealerId ? { ...d, dealerStatus: statusValue } : d))
      );
    } catch (error: any) {
      Alert.alert("Error", error.message || "Failed to update dealer status.");
    } finally {
      setUpdatingDealerId(null);
    }
  };

  const fetchAllServiceBookings = async () => {
    try {
      setLoadingAdminServices(true);
      const snapshot = await getDocs(collection(db, "serviceBookings"));
      setAllServiceBookings(snapshot.docs.map((d) => ({ id: d.id, ...d.data() } as ServiceBooking)));
    } catch (error: any) {
      Alert.alert("Error", error.message || "Failed to load service bookings.");
    } finally {
      setLoadingAdminServices(false);
    }
  };

  const updateServiceStatus = async (bookingId: string, status: ServiceStatus) => {
    try {
      setUpdatingServiceId(bookingId);
      await updateDoc(doc(db, "serviceBookings", bookingId), { status });
      setAllServiceBookings((prev) =>
        prev.map((b) => (b.id === bookingId ? { ...b, status } : b))
      );
    } catch (error: any) {
      Alert.alert("Error", error.message || "Failed to update service status.");
    } finally {
      setUpdatingServiceId(null);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (error: any) {
      Alert.alert("Logout Error", error.message || "Unable to sign out.");
    }
  };

  if (loadingRole) {
    return (
      <SafeAreaView style={[styles.centered, { backgroundColor: colors.bg }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </SafeAreaView>
    );
  }

  if (userRole === "dealer" && dealerStatus !== "approved") {
    return (
      <SafeAreaView style={[styles.authContainer, { backgroundColor: colors.bg }]}>
        <View style={[styles.authCard, { backgroundColor: colors.card }]}>
          <Text style={[styles.logo, { color: colors.primary }]}>AquaPure</Text>
          <Text style={[styles.authTitle, { color: colors.text }]}>Dealer Approval Pending</Text>
          <Text style={[styles.dealerHint, { color: colors.subText }]}>
            Your dealer account status is currently "{dealerStatus}". Please wait for an administrator to approve your account.
          </Text>
          <TouchableOpacity style={styles.primaryButton} onPress={handleLogout}>
            <Text style={styles.buttonText}>Logout</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // CUSTOMER PROFILE SCREEN
  if (showProfile) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.bg }]}>
        <View style={[styles.header, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
          <TouchableOpacity onPress={() => setShowProfile(false)}>
            <Text style={[styles.backText, { color: colors.primary }]}>← Back</Text>
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: colors.text }]}>My Profile</Text>
        </View>

        <ScrollView contentContainerStyle={styles.checkoutContent}>
          <View style={[styles.orderCard, { backgroundColor: colors.card }]}>
            <Text style={[styles.orderProductName, { color: colors.text }]}>{user.email}</Text>
            <Text style={[styles.deliveryInfo, { color: colors.subText }]}>
              Role: {userRole.toUpperCase()}
            </Text>
          </View>

          <Text style={[styles.formLabel, { color: colors.text }]}>Full Name</Text>
          <TextInput
            style={[styles.input, { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text }]}
            placeholder="Enter full name"
            placeholderTextColor={colors.subText}
            value={profileName}
            onChangeText={setProfileName}
          />

          <Text style={[styles.formLabel, { color: colors.text }]}>Mobile Number</Text>
          <TextInput
            style={[styles.input, { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text }]}
            placeholder="10 digit mobile number"
            placeholderTextColor={colors.subText}
            keyboardType="number-pad"
            maxLength={10}
            value={profilePhone}
            onChangeText={setProfilePhone}
          />

          <Text style={[styles.formLabel, { color: colors.text }]}>Saved Address</Text>
          <TextInput
            style={[styles.input, styles.addressInput, { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text }]}
            placeholder="Enter address"
            placeholderTextColor={colors.subText}
            multiline
            value={profileAddress}
            onChangeText={setProfileAddress}
          />

          <Text style={[styles.formLabel, { color: colors.text }]}>City</Text>
          <TextInput
            style={[styles.input, { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text }]}
            placeholder="City"
            placeholderTextColor={colors.subText}
            value={profileCity}
            onChangeText={setProfileCity}
          />

          <Text style={[styles.formLabel, { color: colors.text }]}>State</Text>
          <TextInput
            style={[styles.input, { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text }]}
            placeholder="State"
            placeholderTextColor={colors.subText}
            value={profileState}
            onChangeText={setProfileState}
          />

          <Text style={[styles.formLabel, { color: colors.text }]}>PIN Code</Text>
          <TextInput
            style={[styles.input, { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text }]}
            placeholder="6 digit PIN code"
            placeholderTextColor={colors.subText}
            keyboardType="number-pad"
            maxLength={6}
            value={profilePincode}
            onChangeText={setProfilePincode}
          />

          <TouchableOpacity
            style={[styles.primaryButton, savingProfile && styles.disabledButton]}
            onPress={saveProfile}
            disabled={savingProfile}
          >
            {savingProfile ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.buttonText}>Save Profile</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.primaryButton, { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, marginTop: 12 }]}
            onPress={() => setDarkMode((prev) => !prev)}
          >
            <Text style={[styles.buttonText, { color: colors.text }]}>
              Switch to {darkMode ? "Light" : "Dark"} Mode
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    );
  }

  // SERVICE BOOKING FORM SCREEN
  if (showServiceBooking) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.bg }]}>
        <View style={[styles.header, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
          <TouchableOpacity onPress={() => setShowServiceBooking(false)}>
            <Text style={[styles.backText, { color: colors.primary }]}>← Back</Text>
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Book a Service</Text>
        </View>

        <ScrollView contentContainerStyle={styles.checkoutContent}>
          <Text style={[styles.checkoutTitle, { color: colors.text }]}>Service Request</Text>
          <Text style={[styles.formLabel, { color: colors.text }]}>Select Product</Text>

          {products.map((product) => (
            <TouchableOpacity
              key={product.id}
              style={[
                styles.serviceProductOption,
                { backgroundColor: colors.card, borderColor: colors.border },
                selectedServiceProduct?.id === product.id && {
                  borderColor: colors.primary,
                  borderWidth: 2,
                  backgroundColor: colors.selectedBg,
                },
              ]}
              onPress={() => setSelectedServiceProduct(product)}
            >
              <Text style={[styles.orderProductName, { color: colors.text }]}>{product.name}</Text>
              <Text style={[styles.deliveryInfo, { color: colors.subText }]}>
                ₹{product.price.toLocaleString("en-IN")}
              </Text>
              {selectedServiceProduct?.id === product.id && (
                <Text style={styles.serviceSelectedText}>✓ Selected</Text>
              )}
            </TouchableOpacity>
          ))}

          <Text style={[styles.formLabel, { color: colors.text }]}>Customer Name</Text>
          <TextInput
            style={[styles.input, { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text }]}
            placeholder="Enter your name"
            placeholderTextColor={colors.subText}
            value={serviceCustomerName}
            onChangeText={setServiceCustomerName}
          />

          <Text style={[styles.formLabel, { color: colors.text }]}>Service Type</Text>
          {["Installation", "Repair", "Maintenance", "Filter Replacement"].map((type) => (
            <TouchableOpacity
              key={type}
              style={[
                styles.serviceProductOption,
                { backgroundColor: colors.card, borderColor: colors.border },
                serviceType === type && {
                  borderColor: colors.primary,
                  borderWidth: 2,
                  backgroundColor: colors.selectedBg,
                },
              ]}
              onPress={() => setServiceType(type)}
            >
              <Text style={[styles.orderProductName, { color: colors.text }]}>
                {serviceType === type ? "✓ " : ""}
                {type}
              </Text>
            </TouchableOpacity>
          ))}

          <Text style={[styles.formLabel, { color: colors.text }]}>Preferred Date (YYYY-MM-DD)</Text>
          <TextInput
            style={[styles.input, { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text }]}
            placeholder="2026-12-25"
            placeholderTextColor={colors.subText}
            value={preferredDate}
            onChangeText={setPreferredDate}
          />

          <Text style={[styles.formLabel, { color: colors.text }]}>Mobile Number</Text>
          <TextInput
            style={[styles.input, { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text }]}
            placeholder="10 digit mobile number"
            placeholderTextColor={colors.subText}
            keyboardType="number-pad"
            maxLength={10}
            value={serviceMobile}
            onChangeText={setServiceMobile}
          />

          <Text style={[styles.formLabel, { color: colors.text }]}>Service Address</Text>
          <TextInput
            style={[styles.input, styles.addressInput, { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text }]}
            placeholder="Enter complete address"
            placeholderTextColor={colors.subText}
            multiline
            value={serviceAddress}
            onChangeText={setServiceAddress}
          />

          <Text style={[styles.formLabel, { color: colors.text }]}>Additional Notes</Text>
          <TextInput
            style={[styles.input, styles.addressInput, { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text }]}
            placeholder="Describe your service problem (optional)"
            placeholderTextColor={colors.subText}
            multiline
            value={serviceNotes}
            onChangeText={setServiceNotes}
          />

          <TouchableOpacity
            style={[styles.primaryButton, bookingService && styles.disabledButton]}
            onPress={createServiceBooking}
            disabled={bookingService}
          >
            {bookingService ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.buttonText}>Submit Service Booking</Text>
            )}
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    );
  }

  // CUSTOMER MY SERVICES SCREEN
  if (showMyServices) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.bg }]}>
        <View style={[styles.header, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
          <TouchableOpacity onPress={() => setShowMyServices(false)}>
            <Text style={[styles.backText, { color: colors.primary }]}>← Back</Text>
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: colors.text }]}>My Services</Text>
        </View>

        <ScrollView contentContainerStyle={styles.ordersContent}>
          {loadingServices ? (
            <ActivityIndicator size="large" color={colors.primary} />
          ) : serviceBookings.length === 0 ? (
            <Text style={[styles.emptyText, { color: colors.subText }]}>No service bookings found.</Text>
          ) : (
            serviceBookings.map((booking) => (
              <View key={booking.id} style={[styles.orderCard, { backgroundColor: colors.card }]}>
                <Text style={[styles.orderId, { color: colors.primary }]}>Booking ID: {booking.id}</Text>
                <Text style={[styles.orderProductName, { color: colors.text }]}>{booking.productName}</Text>
                <Text style={[styles.deliveryInfo, { color: colors.subText }]}>Service: {booking.serviceType}</Text>
                <Text style={[styles.deliveryInfo, { color: colors.subText }]}>Preferred Date: {booking.preferredDate}</Text>
                <Text style={[styles.deliveryInfo, { color: colors.subText }]}>Address: {booking.address}</Text>
                <Text style={[styles.deliveryInfo, { color: colors.subText }]}>Notes: {booking.notes || "None"}</Text>
                <View style={styles.statusRow}>
                  <Text style={[styles.orderStatusLabel, { color: colors.subText }]}>Status</Text>
                  <Text style={[styles.orderStatus, { color: colors.primary }]}>{booking.status}</Text>
                </View>
              </View>
            ))
          )}

          <TouchableOpacity style={styles.primaryButton} onPress={fetchMyServices} disabled={loadingServices}>
            <Text style={styles.buttonText}>Refresh My Services</Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    );
  }

  // PRODUCT DETAILS SCREEN WITH IMAGE ZOOM MODAL
  if (selectedProduct) {
    const unitPrice = getProductPrice(selectedProduct);
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.bg }]}>
        <View style={[styles.header, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
          <TouchableOpacity onPress={() => setSelectedProduct(null)}>
            <Text style={[styles.backText, { color: colors.primary }]}>← Back</Text>
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Product Details</Text>
        </View>
        <ScrollView contentContainerStyle={styles.detailsContent}>
          <TouchableOpacity
            activeOpacity={0.9}
            onPress={() => {
              setZoomScale(1);
              setImageZoomVisible(true);
            }}
          >
            <Image source={{ uri: selectedProduct.image }} style={styles.detailsImage} />
            <Text style={[styles.zoomHint, { color: colors.primary }]}>Tap image to zoom</Text>
          </TouchableOpacity>

          <Text style={[styles.detailsCategory, { color: colors.primary }]}>{selectedProduct.category}</Text>
          <Text style={[styles.detailsTitle, { color: colors.text }]}>{selectedProduct.name}</Text>
          <Text style={styles.detailsPrice}>
            ₹{unitPrice.toLocaleString("en-IN")}
            {userRole === "dealer" ? " (Wholesale)" : ""}
          </Text>
          <Text style={[styles.detailsDescription, { color: colors.subText }]}>{selectedProduct.description}</Text>

          <TouchableOpacity style={styles.primaryButton} onPress={() => addToCart(selectedProduct)}>
            <Text style={styles.buttonText}>Add to Cart</Text>
          </TouchableOpacity>
        </ScrollView>

        <Modal
          visible={imageZoomVisible}
          transparent={true}
          animationType="fade"
          onRequestClose={() => setImageZoomVisible(false)}
        >
          <SafeAreaView style={styles.zoomModalContainer}>
            <View style={styles.zoomHeader}>
              <Text style={styles.zoomTitle}>{selectedProduct.name}</Text>
              <TouchableOpacity onPress={() => setImageZoomVisible(false)} style={styles.zoomCloseBtn}>
                <Text style={styles.zoomCloseText}>Close ✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView
              horizontal
              contentContainerStyle={styles.zoomScrollContent}
              maximumZoomScale={3}
              minimumZoomScale={1}
            >
              <ScrollView contentContainerStyle={styles.zoomScrollContent}>
                <Image
                  source={{ uri: selectedProduct.image }}
                  style={{
                    width: 340 * zoomScale,
                    height: 340 * zoomScale,
                    borderRadius: 12,
                  }}
                  resizeMode="contain"
                />
              </ScrollView>
            </ScrollView>

            <View style={styles.zoomControls}>
              {[1, 2, 3].map((scale) => (
                <TouchableOpacity
                  key={scale}
                  style={[
                    styles.zoomLevelBtn,
                    zoomScale === scale && styles.zoomLevelBtnActive,
                  ]}
                  onPress={() => setZoomScale(scale)}
                >
                  <Text style={styles.zoomLevelText}>{scale}x</Text>
                </TouchableOpacity>
              ))}
            </View>
          </SafeAreaView>
        </Modal>
      </SafeAreaView>
    );
  }

  // CHECKOUT SCREEN
  if (showCheckout) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.bg }]}>
        <View style={[styles.header, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
          <TouchableOpacity onPress={() => setShowCheckout(false)}>
            <Text style={[styles.backText, { color: colors.primary }]}>← Back</Text>
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Checkout</Text>
        </View>
        <ScrollView contentContainerStyle={styles.checkoutContent}>
          <Text style={[styles.checkoutTitle, { color: colors.text }]}>Delivery Details</Text>
          <TextInput style={[styles.input, { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text }]} placeholder="Full Name" placeholderTextColor={colors.subText} value={customerName} onChangeText={setCustomerName} />
          <TextInput style={[styles.input, { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text }]} placeholder="Mobile Number (10 digits)" placeholderTextColor={colors.subText} keyboardType="number-pad" maxLength={10} value={mobileNumber} onChangeText={setMobileNumber} />
          <TextInput style={[styles.input, styles.addressInput, { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text }]} placeholder="Delivery Address" placeholderTextColor={colors.subText} multiline value={deliveryAddress} onChangeText={setDeliveryAddress} />
          <TextInput style={[styles.input, { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text }]} placeholder="City" placeholderTextColor={colors.subText} value={city} onChangeText={setCity} />
          <TextInput style={[styles.input, { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text }]} placeholder="State" placeholderTextColor={colors.subText} value={state} onChangeText={setState} />
          <TextInput style={[styles.input, { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text }]} placeholder="PIN Code (6 digits)" placeholderTextColor={colors.subText} keyboardType="number-pad" maxLength={6} value={pincode} onChangeText={setPincode} />

          <View style={[styles.summaryBox, { backgroundColor: colors.card }]}>
            <Text style={[styles.summaryText, { color: colors.subText }]}>Items: {cartCount}</Text>
            <Text style={[styles.summaryTotal, { color: colors.text }]}>Total: ₹{cartTotal.toLocaleString("en-IN")}</Text>
          </View>

          <TouchableOpacity style={[styles.primaryButton, placingOrder && styles.disabledButton]} onPress={placeOrder} disabled={placingOrder}>
            {placingOrder ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.buttonText}>Place Order</Text>}
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    );
  }

  // CART SCREEN
  if (showCart) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.bg }]}>
        <View style={[styles.header, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
          <TouchableOpacity onPress={() => setShowCart(false)}>
            <Text style={[styles.backText, { color: colors.primary }]}>← Back</Text>
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Your Cart ({cartCount})</Text>
        </View>
        <ScrollView contentContainerStyle={styles.ordersContent}>
          {cart.length === 0 ? (
            <Text style={[styles.emptyText, { color: colors.subText }]}>Your cart is empty.</Text>
          ) : (
            cart.map((item) => {
              const unitPrice = getProductPrice(item.product);
              return (
                <View key={item.product.id} style={[styles.orderCard, { backgroundColor: colors.card }]}>
                  <Text style={[styles.orderProductName, { color: colors.text }]}>{item.product.name}</Text>
                  <Text style={[styles.deliveryInfo, { color: colors.subText }]}>₹{unitPrice.toLocaleString("en-IN")} each</Text>
                  <View style={styles.qtyRow}>
                    <TouchableOpacity style={styles.qtyBtn} onPress={() => decreaseQuantity(item.product.id)}>
                      <Text style={styles.qtyBtnText}>-</Text>
                    </TouchableOpacity>
                    <Text style={[styles.qtyText, { color: colors.text }]}>{item.quantity}</Text>
                    <TouchableOpacity style={styles.qtyBtn} onPress={() => increaseQuantity(item.product.id)}>
                      <Text style={styles.qtyBtnText}>+</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.removeBtn} onPress={() => removeFromCart(item.product.id)}>
                      <Text style={styles.removeBtnText}>Remove</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              );
            })
          )}
          {cart.length > 0 && (
            <View style={[styles.summaryBox, { backgroundColor: colors.card }]}>
              <Text style={[styles.summaryTotal, { color: colors.text }]}>Total: ₹{cartTotal.toLocaleString("en-IN")}</Text>
              <TouchableOpacity
                style={styles.primaryButton}
                onPress={() => {
                  setCustomerName(profileName);
                  setMobileNumber(profilePhone);
                  setDeliveryAddress(profileAddress);
                  setCity(profileCity);
                  setState(profileState);
                  setPincode(profilePincode);
                  setShowCheckout(true);
                }}
              >
                <Text style={styles.buttonText}>Proceed to Checkout</Text>
              </TouchableOpacity>
            </View>
          )}
        </ScrollView>
      </SafeAreaView>
    );
  }

  // MY ORDERS SCREEN
  if (showOrders) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.bg }]}>
        <View style={[styles.header, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
          <TouchableOpacity onPress={() => setShowOrders(false)}>
            <Text style={[styles.backText, { color: colors.primary }]}>← Back</Text>
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: colors.text }]}>My Orders</Text>
        </View>
        <ScrollView contentContainerStyle={styles.ordersContent}>
          {loadingOrders ? (
            <ActivityIndicator size="large" color={colors.primary} />
          ) : orders.length === 0 ? (
            <Text style={[styles.emptyText, { color: colors.subText }]}>No orders found.</Text>
          ) : (
            orders.map((order) => (
              <View key={order.id} style={[styles.orderCard, { backgroundColor: colors.card }]}>
                <Text style={[styles.orderId, { color: colors.primary }]}>Order ID: {order.id}</Text>
                <Text style={[styles.summaryTotal, { color: colors.text }]}>
                  Total: ₹{Number(order.totalAmount || 0).toLocaleString("en-IN")}
                </Text>
                <OrderTracker status={order.status} colors={colors} />
              </View>
            ))
          )}
          <TouchableOpacity style={styles.primaryButton} onPress={fetchMyOrders}>
            <Text style={styles.buttonText}>Refresh Orders</Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    );
  }

  // ADMIN DASHBOARD SCREEN
  if (showAdminDashboard) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.bg }]}>
        <View style={[styles.header, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
          <TouchableOpacity onPress={() => setShowAdminDashboard(false)}>
            <Text style={[styles.backText, { color: colors.primary }]}>← Back</Text>
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Admin Dashboard</Text>
        </View>
        <ScrollView contentContainerStyle={styles.ordersContent}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Dealer Approvals</Text>
          <TouchableOpacity style={styles.primaryButton} onPress={fetchDealerAccounts} disabled={loadingDealers}>
            <Text style={styles.buttonText}>Refresh Dealers</Text>
          </TouchableOpacity>
          {loadingDealers ? (
            <ActivityIndicator color={colors.primary} />
          ) : (
            dealerAccounts.map((dealer) => (
              <View key={dealer.id} style={[styles.orderCard, { backgroundColor: colors.card }]}>
                <Text style={[styles.orderProductName, { color: colors.text }]}>{dealer.name}</Text>
                <Text style={[styles.deliveryInfo, { color: colors.subText }]}>{dealer.email}</Text>
                <Text style={[styles.deliveryInfo, { color: colors.subText }]}>Status: {dealer.dealerStatus || "pending"}</Text>
                <View style={styles.adminStatusButtons}>
                  <TouchableOpacity
                    style={[styles.statusButton, styles.deliveredButton]}
                    disabled={updatingDealerId === dealer.id}
                    onPress={() => updateDealerStatus(dealer.id, "approved")}
                  >
                    <Text style={styles.statusButtonText}>Approve</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.statusButton, styles.pendingButton]}
                    disabled={updatingDealerId === dealer.id}
                    onPress={() => updateDealerStatus(dealer.id, "rejected")}
                  >
                    <Text style={styles.statusButtonText}>Reject</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))
          )}

          <Text style={[styles.sectionTitle, { color: colors.text }]}>Service Booking Management</Text>
          <TouchableOpacity style={styles.primaryButton} onPress={fetchAllServiceBookings} disabled={loadingAdminServices}>
            {loadingAdminServices ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.buttonText}>Refresh Service Bookings</Text>}
          </TouchableOpacity>
          {loadingAdminServices ? (
            <ActivityIndicator color={colors.primary} style={{ marginTop: 15 }} />
          ) : allServiceBookings.length === 0 ? (
            <Text style={[styles.emptyText, { color: colors.subText }]}>No service bookings found.</Text>
          ) : (
            allServiceBookings.map((booking) => (
              <View key={booking.id} style={[styles.orderCard, { backgroundColor: colors.card }]}>
                <Text style={[styles.orderId, { color: colors.primary }]}>Booking ID: {booking.id}</Text>
                <Text style={[styles.orderProductName, { color: colors.text }]}>{booking.customerName || "Customer"}</Text>
                <Text style={[styles.deliveryInfo, { color: colors.subText }]}>Email: {booking.customerEmail}</Text>
                <Text style={[styles.deliveryInfo, { color: colors.subText }]}>Mobile: {booking.mobileNumber}</Text>
                <Text style={[styles.deliveryInfo, { color: colors.subText }]}>Product: {booking.productName}</Text>
                <Text style={[styles.deliveryInfo, { color: colors.subText }]}>Service: {booking.serviceType}</Text>
                <Text style={[styles.deliveryInfo, { color: colors.subText }]}>Date: {booking.preferredDate}</Text>
                <Text style={[styles.deliveryInfo, { color: colors.subText }]}>Address: {booking.address}</Text>
                <Text style={[styles.deliveryInfo, { color: colors.subText }]}>Notes: {booking.notes || "None"}</Text>
                <View style={styles.statusRow}>
                  <Text style={[styles.orderStatusLabel, { color: colors.subText }]}>Current Status</Text>
                  <Text style={[styles.orderStatus, { color: colors.primary }]}>{booking.status}</Text>
                </View>
                {updatingServiceId === booking.id ? (
                  <ActivityIndicator color={colors.primary} />
                ) : (
                  <View style={styles.adminStatusButtons}>
                    {(["approved", "scheduled", "completed", "rejected"] as ServiceStatus[]).map((status) => (
                      <TouchableOpacity
                        key={status}
                        style={[
                          styles.statusButton,
                          status === "rejected"
                            ? styles.pendingButton
                            : status === "completed"
                            ? styles.deliveredButton
                            : styles.shippedButton,
                        ]}
                        onPress={() => updateServiceStatus(booking.id, status)}
                      >
                        <Text style={styles.statusButtonText}>{status.charAt(0).toUpperCase() + status.slice(1)}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
              </View>
            ))
          )}

          <Text style={[styles.sectionTitle, { color: colors.text }]}>Customer Orders</Text>
          <TouchableOpacity style={styles.primaryButton} onPress={fetchAllOrders} disabled={loadingAdminOrders}>
            <Text style={styles.buttonText}>Refresh Orders</Text>
          </TouchableOpacity>
          {loadingAdminOrders ? (
            <ActivityIndicator color={colors.primary} />
          ) : (
            allOrders.map((order) => (
              <View key={order.id} style={[styles.orderCard, { backgroundColor: colors.card }]}>
                <Text style={[styles.orderId, { color: colors.primary }]}>Order ID: {order.id}</Text>
                <Text style={[styles.deliveryInfo, { color: colors.subText }]}>
                  Customer: {order.customerName} ({order.customerEmail})
                </Text>
                <Text style={[styles.deliveryInfo, { color: colors.subText }]}>Status: {order.status}</Text>
                {updatingOrderId === order.id ? (
                  <ActivityIndicator color={colors.primary} />
                ) : (
                  <View style={styles.adminStatusButtons}>
                    {(["pending", "shipped", "delivered"] as OrderStatus[]).map((status) => (
                      <TouchableOpacity
                        key={status}
                        style={[
                          styles.statusButton,
                          status === "pending"
                            ? styles.pendingButton
                            : status === "delivered"
                            ? styles.deliveredButton
                            : styles.shippedButton,
                        ]}
                        onPress={() => updateOrderStatus(order.id, status)}
                      >
                        <Text style={styles.statusButtonText}>{status.charAt(0).toUpperCase() + status.slice(1)}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
              </View>
            ))
          )}
        </ScrollView>
      </SafeAreaView>
    );
  }

  // CUSTOMER / MAIN HOME SCREEN
  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.bg }]}>
      <ScrollView>
        <View style={[styles.topBar, { backgroundColor: colors.card }]}>
          <View>
            <Text style={[styles.logo, { color: colors.primary }]}>AquaPure</Text>
            <Text style={[styles.roleBadge, { color: colors.subText }]}>
              Role: {userRole.toUpperCase()}
            </Text>
          </View>
          <View style={styles.topActions}>
            <TouchableOpacity style={styles.smallBtn} onPress={() => setDarkMode((prev) => !prev)}>
              <Text style={styles.smallBtnText}>{darkMode ? "Light" : "Dark"}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.smallBtn} onPress={() => setShowProfile(true)}>
              <Text style={styles.smallBtnText}>Profile</Text>
            </TouchableOpacity>
            {userRole === "admin" && (
              <TouchableOpacity
                style={styles.smallBtn}
                onPress={() => {
                  setShowAdminDashboard(true);
                  fetchAllOrders();
                  fetchDealerAccounts();
                  fetchAllServiceBookings();
                }}
              >
                <Text style={styles.smallBtnText}>Admin</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity
              style={styles.smallBtn}
              onPress={() => {
                setShowOrders(true);
                fetchMyOrders();
              }}
            >
              <Text style={styles.smallBtnText}>Orders</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.smallBtn} onPress={() => setShowCart(true)}>
              <Text style={styles.smallBtnText}>Cart ({cartCount})</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
              <Text style={styles.smallBtnText}>Logout</Text>
            </TouchableOpacity>
          </View>
        </View>

        <TextInput
          style={[styles.searchInput, { backgroundColor: colors.card, borderColor: colors.border, color: colors.text }]}
          placeholder="Search purifiers, filters, dispensers..."
          placeholderTextColor={colors.subText}
          value={search}
          onChangeText={setSearch}
        />

        <View style={styles.serviceHomeButtons}>
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={() => {
              setShowServiceBooking(true);
              setSelectedServiceProduct(null);
            }}
          >
            <Text style={styles.buttonText}>+ Book a Service</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.primaryButton, { backgroundColor: "#16834A" }]}
            onPress={() => {
              setShowMyServices(true);
              fetchMyServices();
            }}
          >
            <Text style={styles.buttonText}>My Service Bookings</Text>
          </TouchableOpacity>
        </View>

        <Text style={[styles.sectionTitle, { color: colors.text }]}>Categories</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryRow}>
          {categories.map((cat) => (
            <TouchableOpacity
              key={cat}
              style={[
                styles.categoryChip,
                { backgroundColor: colors.card, borderColor: colors.border },
                selectedCategory === cat && styles.categoryChipActive,
              ]}
              onPress={() => setSelectedCategory(cat)}
            >
              <Text
                style={[
                  styles.categoryText,
                  { color: colors.text },
                  selectedCategory === cat && styles.categoryTextActive,
                ]}
              >
                {cat}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Products ({filteredProducts.length})
        </Text>
        <View style={styles.productGrid}>
          {filteredProducts.map((product) => {
            const unitPrice = getProductPrice(product);
            return (
              <TouchableOpacity
                key={product.id}
                style={[styles.productCard, { backgroundColor: colors.card }]}
                onPress={() => setSelectedProduct(product)}
              >
                <Image source={{ uri: product.image }} style={styles.productImage} />
                <Text style={[styles.productName, { color: colors.text }]} numberOfLines={2}>
                  {product.name}
                </Text>
                <Text style={[styles.productPrice, { color: colors.primary }]}>
                  ₹{unitPrice.toLocaleString("en-IN")}
                </Text>
                <TouchableOpacity style={styles.addBtn} onPress={() => addToCart(product)}>
                  <Text style={styles.addBtnText}>Add to Cart</Text>
                </TouchableOpacity>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// ROOT APP
export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setInitializing(false);
    });
    return unsubscribe;
  }, []);

  if (initializing) {
    return (
      <SafeAreaView style={styles.centered}>
        <ActivityIndicator size="large" color="#087ECA" />
      </SafeAreaView>
    );
  }

  return user ? <ShopApp user={user} /> : <AuthScreen />;
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F4F8FB" },
  centered: { flex: 1, justifyContent: "center", alignItems: "center" },
  authContainer: { flex: 1, justifyContent: "center", padding: 20, backgroundColor: "#F4F8FB" },
  authCard: { backgroundColor: "#FFFFFF", borderRadius: 14, padding: 22, elevation: 3 },
  logo: { fontSize: 26, fontWeight: "bold", color: "#087ECA" },
  tagline: { fontSize: 13, color: "#5C6F82", marginBottom: 14 },
  authTitle: { fontSize: 20, fontWeight: "bold", marginBottom: 12 },
  formLabel: { fontSize: 14, fontWeight: "600", color: "#223445", marginTop: 10, marginBottom: 6 },
  input: { backgroundColor: "#F7FAFC", borderWidth: 1, borderColor: "#DCE5EF", borderRadius: 9, padding: 12, marginBottom: 10 },
  addressInput: { minHeight: 75, textAlignVertical: "top" },
  accountTypeRow: { flexDirection: "row", gap: 10, marginBottom: 8 },
  accountTypeButton: { flex: 1, padding: 11, borderRadius: 8, borderWidth: 1, borderColor: "#DCE5EF", alignItems: "center" },
  accountTypeSelected: { backgroundColor: "#EAF5FF", borderColor: "#087ECA" },
  accountTypeText: { color: "#223445", fontWeight: "600" },
  accountTypeTextSelected: { color: "#087ECA" },
  dealerHint: { fontSize: 12, color: "#5C6F82", marginBottom: 10 },
  primaryButton: { backgroundColor: "#087ECA", padding: 14, borderRadius: 10, alignItems: "center", marginTop: 8 },
  disabledButton: { opacity: 0.65 },
  buttonText: { color: "#FFFFFF", fontWeight: "bold", fontSize: 15 },
  switchButton: { marginTop: 14, alignItems: "center" },
  switchText: { color: "#087ECA", fontWeight: "600" },
  header: { flexDirection: "row", alignItems: "center", padding: 14, backgroundColor: "#FFFFFF", borderBottomWidth: 1, borderBottomColor: "#E3EAF2", gap: 14 },
  backText: { color: "#087ECA", fontWeight: "bold", fontSize: 15 },
  headerTitle: { fontSize: 18, fontWeight: "bold", color: "#1A2B3C" },
  topBar: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 14, backgroundColor: "#FFFFFF" },
  roleBadge: { fontSize: 11, color: "#5C6F82", fontWeight: "700" },
  topActions: { flexDirection: "row", gap: 6, flexWrap: "wrap", justifyContent: "flex-end", maxWidth: "68%" },
  smallBtn: { backgroundColor: "#087ECA", paddingHorizontal: 9, paddingVertical: 6, borderRadius: 7 },
  logoutBtn: { backgroundColor: "#C62828", paddingHorizontal: 9, paddingVertical: 6, borderRadius: 7 },
  smallBtnText: { color: "#FFFFFF", fontSize: 12, fontWeight: "bold" },
  searchInput: { backgroundColor: "#FFFFFF", margin: 14, marginBottom: 8, padding: 12, borderRadius: 10, borderWidth: 1, borderColor: "#DCE5EF" },
  sectionTitle: { fontSize: 17, fontWeight: "bold", color: "#1A2B3C", paddingHorizontal: 16, marginTop: 14, marginBottom: 8 },
  categoryRow: { paddingHorizontal: 14, gap: 8 },
  categoryChip: { backgroundColor: "#FFFFFF", paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor: "#DCE5EF" },
  categoryChipActive: { backgroundColor: "#087ECA", borderColor: "#087ECA" },
  categoryText: { color: "#1A2B3C", fontWeight: "600" },
  categoryTextActive: { color: "#FFFFFF" },
  productGrid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", paddingHorizontal: 14, paddingBottom: 24 },
  productCard: { width: "48.5%", backgroundColor: "#FFFFFF", borderRadius: 11, padding: 10, marginBottom: 12 },
  productImage: { width: "100%", height: 110, borderRadius: 8, marginBottom: 8 },
  productName: { fontSize: 14, fontWeight: "700", color: "#1A2B3C" },
  productPrice: { fontSize: 15, fontWeight: "bold", color: "#087ECA", marginVertical: 4 },
  addBtn: { backgroundColor: "#087ECA", padding: 8, borderRadius: 7, alignItems: "center" },
  addBtnText: { color: "#FFFFFF", fontWeight: "bold", fontSize: 12 },
  detailsContent: { padding: 16 },
  detailsImage: { width: "100%", height: 240, borderRadius: 12, marginBottom: 6 },
  zoomHint: { textAlign: "center", fontSize: 12, fontWeight: "600", marginBottom: 10 },
  detailsCategory: { color: "#087ECA", fontWeight: "700" },
  detailsTitle: { fontSize: 22, fontWeight: "bold", marginVertical: 4 },
  detailsPrice: { fontSize: 20, fontWeight: "bold", color: "#16834A" },
  detailsDescription: { color: "#445668", marginVertical: 12, lineHeight: 20 },
  zoomModalContainer: { flex: 1, backgroundColor: "rgba(0,0,0,0.95)", justifyContent: "space-between", paddingVertical: 16 },
  zoomHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 16 },
  zoomTitle: { color: "#FFFFFF", fontSize: 16, fontWeight: "bold", flex: 1, marginRight: 10 },
  zoomCloseBtn: { backgroundColor: "#334155", paddingHorizontal: 12, paddingVertical: 7, borderRadius: 8 },
  zoomCloseText: { color: "#FFFFFF", fontWeight: "bold" },
  zoomScrollContent: { flexGrow: 1, justifyContent: "center", alignItems: "center" },
  zoomControls: { flexDirection: "row", justifyContent: "center", gap: 12, paddingHorizontal: 16 },
  zoomLevelBtn: { backgroundColor: "#334155", paddingHorizontal: 18, paddingVertical: 9, borderRadius: 20 },
  zoomLevelBtnActive: { backgroundColor: "#087ECA" },
  zoomLevelText: { color: "#FFFFFF", fontWeight: "bold" },
  checkoutContent: { padding: 16, paddingBottom: 36 },
  checkoutTitle: { fontSize: 20, fontWeight: "bold", marginBottom: 10 },
  summaryBox: { backgroundColor: "#FFFFFF", padding: 14, borderRadius: 10, marginVertical: 12 },
  summaryText: { fontSize: 15, color: "#445668" },
  summaryTotal: { fontSize: 18, fontWeight: "bold", color: "#1A2B3C" },
  ordersContent: { padding: 16, paddingBottom: 36 },
  emptyText: { textAlign: "center", color: "#5C6F82", marginVertical: 20 },
  orderCard: { backgroundColor: "#FFFFFF", borderRadius: 11, padding: 14, marginBottom: 12 },
  orderId: { fontWeight: "bold", color: "#087ECA", marginBottom: 4 },
  orderProductName: { fontSize: 15, fontWeight: "700", color: "#1A2B3C" },
  deliveryInfo: { fontSize: 13, color: "#445668", marginTop: 2 },
  statusRow: { flexDirection: "row", justifyContent: "space-between", marginTop: 8 },
  orderStatusLabel: { fontWeight: "600", color: "#445668" },
  orderStatus: { fontWeight: "bold", color: "#087ECA" },
  qtyRow: { flexDirection: "row", alignItems: "center", gap: 10, marginTop: 10 },
  qtyBtn: { backgroundColor: "#EAF5FF", paddingHorizontal: 12, paddingVertical: 6, borderRadius: 6 },
  qtyBtnText: { fontWeight: "bold", color: "#087ECA", fontSize: 16 },
  qtyText: { fontWeight: "bold", fontSize: 15 },
  removeBtn: { marginLeft: "auto" },
  removeBtnText: { color: "#C62828", fontWeight: "700" },
  adminStatusButtons: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 8 },
  statusButton: { paddingHorizontal: 10, paddingVertical: 7, borderRadius: 7 },
  pendingButton: { backgroundColor: "#C62828" },
  shippedButton: { backgroundColor: "#087ECA" },
  deliveredButton: { backgroundColor: "#16834A" },
  statusButtonText: { color: "#FFFFFF", fontWeight: "bold", fontSize: 12 },
  trackerContainer: { marginTop: 10 },
  trackerTitle: { fontWeight: "700", marginBottom: 8 },
  trackerRow: { flexDirection: "row", alignItems: "center" },
  trackerStep: { alignItems: "center" },
  trackerCircle: { width: 26, height: 26, borderRadius: 13, backgroundColor: "#DCE5EF", justifyContent: "center", alignItems: "center" },
  trackerCircleCompleted: { backgroundColor: "#16834A" },
  trackerCheck: { color: "#FFFFFF", fontWeight: "bold", fontSize: 12 },
  trackerLabel: { fontSize: 11, color: "#5C6F82", marginTop: 4 },
  trackerLabelCompleted: { color: "#16834A", fontWeight: "700" },
  trackerLine: { flex: 1, height: 2, backgroundColor: "#DCE5EF", marginHorizontal: 4, marginBottom: 16 },
  trackerLineCompleted: { backgroundColor: "#16834A" },
  serviceHomeButtons: { paddingHorizontal: 16, gap: 8, marginTop: 5 },
  serviceProductOption: { backgroundColor: "#FFFFFF", borderWidth: 1, borderColor: "#DCE5EF", borderRadius: 9, padding: 13, marginBottom: 9 },
  serviceSelectedText: { color: "#16834A", fontWeight: "bold", marginTop: 5 },
});