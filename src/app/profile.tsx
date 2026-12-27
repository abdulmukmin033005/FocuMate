import { useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
    ActivityIndicator,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { supabase } from "../../lib/supabase";
import { useAuth } from "../auth/AuthContext";
import { SessionExpiredError } from "../security/api";
import {
    getProfile,
    testUnauthenticatedRequest,
    type Profile,
    type UnauthenticatedTestResult,
} from "../services/profileService";
import { useUser } from "../state/UserContext";
import { decodeJwtPayload } from "../utils/jwt";

/* eslint-disable react-hooks/set-state-in-effect, react-hooks/purity */
function formatDate(value?: string | Date | null) {
  if (!value) return "-";
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? "-" : date.toLocaleString("id-ID");
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View
      style={localStyles.row}
      accessible
      accessibilityLabel={`${label}: ${value}`}
    >
      <Text style={localStyles.rowLabel}>{label}</Text>
      <Text style={localStyles.rowValue} selectable>
        {value}
      </Text>
    </View>
  );
}

export default function ProfileScreen() {
  const router = useRouter();
  const { signOut } = useAuth();
  const { displayName, updateProfile } = useUser();

  const [profile, setProfile] = useState<Profile | null>(null);
  const [tokenPreview, setTokenPreview] = useState("");
  const [tokenExpiry, setTokenExpiry] = useState<Date | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [testResult, setTestResult] = useState<UnauthenticatedTestResult | null>(null);
  const [testing, setTesting] = useState(false);
  const [logs, setLogs] = useState<string[]>([]);
  const [displayNameInput, setDisplayNameInput] = useState(displayName);

  const addLog = useCallback((message: string) => {
    console.log(message);
    setLogs((previous) => [...previous, message]);
  }, []);

  const loadProfile = useCallback(async () => {
    setLoading(true);
    setError("");
    addLog("Request -> GET /auth/v1/user");

    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const token = sessionData.session?.access_token;

      if (token) {
        setTokenPreview(`${token.slice(0, 18)}...`);
        addLog(`Headers: Authorization: Bearer ${token.slice(0, 12)}...`);

        const payload = decodeJwtPayload(token);
        const exp = typeof payload?.exp === "number" ? payload.exp : null;
        setTokenExpiry(exp ? new Date(exp * 1000) : null);
      }

      const data = await getProfile();
      setProfile(data);
      addLog("Response: 200 OK (data terlindungi diterima)");
    } catch (err) {
      if (err instanceof SessionExpiredError) {

        addLog("Response: 401 -> session dihapus, kembali ke login");
        return;
      }

      const message = err instanceof Error ? err.message : "Gagal memuat data.";
      addLog(`Response: error -> ${message}`);
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [addLog]);

  useEffect(() => {
    void Promise.resolve().then(loadProfile);
  }, [loadProfile]);

  const handleUnauthenticatedTest = async () => {
    if (testing) return;

    setTesting(true);
    setTestResult(null);
    addLog("Request -> GET /auth/v1/user (TANPA header Authorization)");

    const result = await testUnauthenticatedRequest();
    setTestResult(result);
    addLog(`Response: ${result.status || "gagal"} -> ${result.message}`);
    setTesting(false);
  };

  const handleLogout = async () => {
    addLog("Logout -> session dicabut di Supabase dan dihapus dari perangkat");
    await signOut();
  };

  const handleUpdateDisplayName = async () => {
    if (!displayNameInput) return;

    addLog(`Memperbarui displayName menjadi "${displayNameInput}"`);
    const { error } = await supabase.auth.updateUser({ data: { displayName: displayNameInput } });

    if (error) {
      setError(error.message);
      addLog(`Gagal memperbarui displayName: ${error.message}`);
    } else {
      addLog("Berhasil memperbarui displayName");
      updateProfile({ displayName: displayNameInput });
    }
  };

  // Nama awal diambil langsung dari state saat komponen dibuat.

  return (
    <SafeAreaView style={localStyles.safeArea}>
      <ScrollView contentContainerStyle={localStyles.content}>
        <Text style={localStyles.eyebrow}>Protected API</Text>
        <Text style={localStyles.title} accessibilityRole="header">
          Profil Saya
        </Text>
        <Text style={localStyles.description}>
          Data di bawah diambil dari endpoint yang dilindungi menggunakan
          access token (Authorization: Bearer).
        </Text>

        <View style={localStyles.card}>
          <Text style={localStyles.cardTitle} accessibilityRole="header">
            Data dari protected endpoint
          </Text>

          {loading ? (
            <ActivityIndicator
              color="#38BDF8"
              accessibilityLabel="Memuat data profil"
            />
          ) : error ? (
            <Text
              style={localStyles.errorText}
              accessibilityRole="alert"
              accessibilityLiveRegion="polite"
            >
              {error}
            </Text>
          ) : profile ? (
            <>
              <InfoRow label="Email" value={profile.email} />
              <InfoRow label="User ID" value={String(profile.id)} />
              <InfoRow label="Akun dibuat" value={formatDate(profile.created_at)} />
              <InfoRow label="Login terakhir" value={formatDate(profile.last_sign_in_at)} />
            </>
          ) : null}
        </View>

        <View style={localStyles.card}>
          <Text style={localStyles.cardTitle} accessibilityRole="header">
            Access token (JWT)
          </Text>
          <InfoRow label="Status" value={tokenPreview ? "Tersimpan aman di perangkat" : "Tidak ada"} />
          <InfoRow label="Token (dipotong)" value={tokenPreview || "-"} />
          <InfoRow
            label="Kedaluwarsa (exp)"
            value={`${formatDate(tokenExpiry)}${tokenExpiry && tokenExpiry.getTime() < Date.now() ? " (sudah kedaluwarsa)" : ""}`}
          />
        </View>

        <View style={localStyles.card}>
          <Text style={localStyles.cardTitle} accessibilityRole="header">
            Tes keamanan
          </Text>

          <Pressable
            style={localStyles.secondaryButton}
            onPress={loadProfile}
            disabled={loading}
            accessibilityRole="button"
            accessibilityLabel="Muat ulang data dengan token"
            accessibilityHint="Mengirim request ke protected API dengan header Authorization"
            accessibilityState={{ disabled: loading }}
          >
            <Text style={localStyles.secondaryButtonText}>
              Request DENGAN token
            </Text>
          </Pressable>

          <Pressable
            style={localStyles.secondaryButton}
            onPress={handleUnauthenticatedTest}
            disabled={testing}
            accessibilityRole="button"
            accessibilityLabel="Tes request tanpa token"
            accessibilityHint="Mengirim request tanpa token, server seharusnya menolak"
            accessibilityState={{ disabled: testing }}
          >
            <Text style={localStyles.secondaryButtonText}>
              {testing ? "Menguji..." : "Request TANPA token"}
            </Text>
          </Pressable>

          {testResult ? (
            <Text
              style={testResult.rejected ? localStyles.okText : localStyles.errorText}
              accessibilityRole="alert"
              accessibilityLiveRegion="polite"
            >
              {testResult.rejected ? "Aman: " : "Perhatian: "}
              {testResult.message}
            </Text>
          ) : null}
        </View>

        <View style={localStyles.card}>
          <Text style={localStyles.cardTitle} accessibilityRole="header">
            Log aktivitas
          </Text>
          {logs.length === 0 ? (
            <Text style={localStyles.logText}>Belum ada aktivitas.</Text>
          ) : (
            logs.map((line, index) => (
              <Text key={`${index}-${line}`} style={localStyles.logText}>
                [{index + 1}] {line}
              </Text>
            ))
          )}
        </View>

        <View style={localStyles.card}>
          <Text style={localStyles.cardTitle} accessibilityRole="header">
            Pengaturan
          </Text>

          <View style={localStyles.row}>
            <Text style={localStyles.rowLabel}>Display Name</Text>
            <TextInput
              style={localStyles.textInput}
              value={displayNameInput}
              onChangeText={setDisplayNameInput}
              placeholder="Masukkan display name"
              placeholderTextColor="#94A3B8"
              selectionColor="#38BDF8"
              accessibilityLabel="Display Name"
              accessibilityHint="Nama yang ditampilkan di profil Anda"
            />
          </View>

          <Pressable
            style={localStyles.primaryButton}
            onPress={handleUpdateDisplayName}
            accessibilityRole="button"
            accessibilityLabel="Perbarui display name"
            accessibilityHint="Mengubah nama yang ditampilkan di profil Anda"
          >
            <Text style={localStyles.primaryButtonText}>Perbarui</Text>
          </Pressable>
        </View>

        <Pressable
          style={localStyles.primaryButton}
          onPress={handleLogout}
          accessibilityRole="button"
          accessibilityLabel="Keluar dari akun"
          accessibilityHint="Menghapus token dan mengakhiri sesi login"
        >
          <Text style={localStyles.primaryButtonText}>Keluar</Text>
        </Pressable>

        <Pressable
          style={localStyles.linkButton}
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Kembali ke halaman sebelumnya"
        >
          <Text style={localStyles.linkText}>Kembali</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const localStyles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#0F172A" },
  content: { padding: 24, paddingBottom: 48, gap: 16 },
  eyebrow: {
    color: "#38BDF8",
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  title: { color: "#F8FAFC", fontSize: 28, fontWeight: "800" },
  description: { color: "#94A3B8", fontSize: 14, lineHeight: 20 },
  card: {
    backgroundColor: "#111827",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#334155",
    padding: 18,
    gap: 10,
  },
  cardTitle: { color: "#F8FAFC", fontSize: 16, fontWeight: "700" },
  row: { gap: 2 },
  rowLabel: { color: "#94A3B8", fontSize: 12 },
  rowValue: { color: "#E2E8F0", fontSize: 14 },
  errorText: { color: "#F87171", fontSize: 14 },
  okText: { color: "#4ADE80", fontSize: 14 },
  logText: {
    color: "#CBD5E1",
    fontSize: 12,
    fontFamily: "monospace",
  },
  primaryButton: {
    backgroundColor: "#38BDF8",
    borderRadius: 14,
    paddingVertical: 15,
    alignItems: "center",
  },
  primaryButtonText: { color: "#082F49", fontSize: 15, fontWeight: "800" },
  secondaryButton: {
    borderWidth: 1,
    borderColor: "#38BDF8",
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: "center",
  },
  secondaryButtonText: { color: "#38BDF8", fontSize: 14, fontWeight: "700" },
  linkButton: { alignItems: "center", paddingVertical: 8 },
  linkText: { color: "#94A3B8", fontSize: 14 },
  textInput: {
    backgroundColor: "#1E293B",
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    color: "#F8FAFC",
    fontSize: 14,
    borderWidth: 1,
    borderColor: "#334155",
  },
});