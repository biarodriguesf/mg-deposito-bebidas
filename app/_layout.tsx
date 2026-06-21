import { CartProvider } from "@/context/CartContext";
import { UserProvider } from "@/context/UserContext";
import { Stack } from "expo-router";

export default function Layout() {
  return (
    <UserProvider>
      <CartProvider>
        <Stack screenOptions={{ headerShown: false }} />
      </CartProvider>
    </UserProvider>
  );
}