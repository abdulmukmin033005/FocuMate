import { useRouter } from "expo-router";
import { useState } from "react";
import { Image, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "../auth/AuthContext";
import { resendConfirmationEmail, sendPasswordResetEmail } from "../auth/authService";
import { styles } from "../styles/styles";

function friendlyError(message: string, code?: string) {
  if (code === "invalid_credentials" || /invalid login credentials/i.test(message)) {
    return "Email atau password salah.";
  }
  if (code === "email_not_confirmed" || /not.*confirmed/i.test(message)) {
    return "Email belum dikonfirmasi. Cek kotak masuk atau folder spam.";
  }
  if (code === "user_already_exists" || /already registered/i.test(message)) {
    return "Email ini sudah terdaftar. Silakan masuk.";
  }
  return message;
}

export default function LoginScreen() {
  
  const { signIn, signUp } = useAuth();
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [infoMessage, setInfoMessage] = useState("");
  const [needsConfirmation, setNeedsConfirmation] = useState(false);

  const isValidEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

  const clearMessages = () => {
    setErrorMessage("");
    setInfoMessage("");
    setNeedsConfirmation(false);
  };

  
  const validateForm = (trimmedEmail: string, trimmedPassword: string) => {
    if (!trimmedEmail || !trimmedPassword) {
      setErrorMessage("Email dan password wajib diisi.");
      return false;
    }
    if (!isValidEmail(trimmedEmail)) {
      setErrorMessage("Format email tidak valid.");
      return false;
    }
    if (trimmedPassword.length < 6) {
      setErrorMessage("Password minimal 6 karakter.");
      return false;
    }
    return true;
  };

  const handleLogin = async () => {
    if (isLoading) return;

    clearMessages();
    const trimmedEmail = email.trim();
    const trimmedPassword = password.trim();

    if (!validateForm(trimmedEmail, trimmedPassword)) return;

    try {
      setIsLoading(true);
      console.log("[1] Login request -> supabase.auth.signInWithPassword");

      const result = await signIn(trimmedEmail, trimmedPassword);

      if (result.error) {
        console.error("LOGIN ERROR:", result.code, result.error);
        setErrorMessage(friendlyError(result.error, result.code));
        setNeedsConfirmation(result.code === "email_not_confirmed");
        return;
      }

      console.log("[2] Login berhasil, session disimpan, guard akan membuka /home");
      router.push("/home");
    } catch (error) {
      console.error("LOGIN ERROR:", error);
      setErrorMessage("Tidak dapat terhubung ke server.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async () => {
    if (isLoading) return;

    clearMessages();
    const trimmedEmail = email.trim();
    const trimmedPassword = password.trim();

    if (!validateForm(trimmedEmail, trimmedPassword)) return;

    try {
      setIsLoading(true);

      const result = await signUp(trimmedEmail, trimmedPassword);

      if (result.error) {
        console.error("REGISTER ERROR:", result.code, result.error);
        setErrorMessage(friendlyError(result.error, result.code));
        return;
      }

      if (result.needsConfirmation) {
        setInfoMessage("Pendaftaran berhasil. Cek email untuk konfirmasi, lalu masuk.");
      }
      
    } catch (error) {
      console.error("REGISTER ERROR:", error);
      setErrorMessage("Tidak dapat membuat akun.");
    } finally {
      setIsLoading(false);
    }
  };

  const handlePasswordReset = async () => {
    if (isLoading) return;

    clearMessages();
    const trimmedEmail = email.trim();

    if (!trimmedEmail || !isValidEmail(trimmedEmail)) {
      setErrorMessage("Masukkan email yang valid terlebih dahulu.");
      return;
    }

    try {
      setIsLoading(true);
      await sendPasswordResetEmail(trimmedEmail);
      setInfoMessage("Email reset password dikirim. Periksa kotak masuk atau spam.");
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Tidak dapat mengatur ulang password.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendConfirmation = async () => {
    if (isLoading) return;

    try {
      setIsLoading(true);
      await resendConfirmationEmail(email.trim());
      setErrorMessage("");
      setNeedsConfirmation(false);
      setInfoMessage("Email konfirmasi dikirim ulang. Periksa kotak masuk atau spam.");
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Tidak dapat mengirim ulang email.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.loginContainer}>
        <View style={styles.loginCard}>
          <View style={styles.loginHeader}>
            <View style={styles.logoWrapper}>
              <Image
                source={require("@/assets/images/logo.png")}
                style={styles.logo}
                resizeMode="contain"
                accessibilityLabel="Logo FocusMate"
              />
            </View>

            <Text style={styles.title} accessibilityRole="header">FocusMate</Text>
            <Text style={styles.loginSubtitle}>
              Masuk untuk menjaga fokus dan menyelesaikan pekerjaan dengan lebih tenang.
            </Text>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Email</Text>
            <TextInput
              style={styles.input}
              placeholder="Masukkan email"
              placeholderTextColor="#64748B"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              accessibilityLabel="Email"
              accessibilityHint="Masukkan alamat email Anda"
              textContentType="emailAddress"
            />
          </View>

          <View style={styles.inputGroup}>
            <View style={styles.passwordRow}>
              <Text style={styles.inputLabel}>Password</Text>
              <Pressable
                onPress={handlePasswordReset}
                accessibilityRole="button"
                accessibilityLabel="Reset password"
                accessibilityHint="Mengirim tautan reset password ke email yang diisi"
              >
                <Text style={styles.linkText}>Lupa?</Text>
              </Pressable>
            </View>
            <TextInput
              style={styles.input}
              placeholder="Masukkan password"
              placeholderTextColor="#64748B"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoComplete="password"
              accessibilityLabel="Password"
              accessibilityHint="Masukkan password Anda"
              textContentType="password"
            />
          </View>

          {errorMessage ? (
            <Text
              style={localStyles.errorText}
              accessibilityRole="alert"
              accessibilityLiveRegion="polite"
            >
              {errorMessage}
            </Text>
          ) : null}

          {needsConfirmation ? (
            <Pressable
              onPress={handleResendConfirmation}
              disabled={isLoading}
              accessibilityRole="button"
              accessibilityLabel="Kirim ulang email konfirmasi"
            >
              <Text style={[styles.linkText, localStyles.resendLink]}>
                Kirim ulang email konfirmasi
              </Text>
            </Pressable>
          ) : null}

          {infoMessage ? (
            <Text
              style={localStyles.infoText}
              accessibilityRole="alert"
              accessibilityLiveRegion="polite"
            >
              {infoMessage}
            </Text>
          ) : null}

          <Pressable
            style={styles.primaryButton}
            onPress={handleLogin}
            disabled={isLoading}
            accessibilityRole="button"
            accessibilityLabel="Masuk ke aplikasi"
            accessibilityHint="Validasi kredensial dan masuk ke halaman utama"
            accessibilityState={{ disabled: isLoading, busy: isLoading }}
          >
            <Text style={styles.primaryButtonText}>
              {isLoading ? "Memproses..." : "Masuk"}
            </Text>
          </Pressable>

          <Pressable
            style={[styles.primaryButton, localStyles.notesButton]}
            onPress={() => router.push("./note")}
            accessibilityRole="button"
            accessibilityLabel="Ke halaman catatan"
          >
            <Text style={styles.primaryButtonText}>Ke Halaman Catatan</Text>
          </Pressable>

          <View style={{ flexDirection: "row", justifyContent: "center", alignItems: "center" }}>
            <Text style={styles.footerText}>Belum punya akun? </Text>
            <Pressable
              style={({ pressed }) => ({
                opacity: isLoading ? 0.5 : pressed ? 0.7 : 1,
                paddingHorizontal: 4,
                paddingVertical: 6,
              })}
              onPress={handleRegister}
              disabled={isLoading}
              accessibilityRole="button"
              accessibilityLabel="Daftar akun baru"
            >
              <Text style={styles.footerLink}>Daftar</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const localStyles = StyleSheet.create({
  errorText: { color: "#F87171", fontSize: 14, marginTop: 4, marginBottom: 4 },
  infoText: { color: "#4ADE80", fontSize: 14, marginTop: 4, marginBottom: 4 },
  resendLink: { marginBottom: 6 },
  notesButton: { marginTop: 12 },
});