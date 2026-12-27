import { useRouter } from "expo-router";
import { useCallback } from "react";
import { Image, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "../auth/AuthContext";
import FeatureCard, { Feature } from "../components/Pertemuan 13/FeatureCard";
import { useUser } from "../state/UserContext";
import { styles } from "../styles/styles";

const focusFeatures: Feature[] = [
  {
    id: 1,
    title: "Timer Fokus",
    description: "Kelola sesi kerja dan istirahat dengan jadwal yang konsisten.",
    route: "/timer",
    badge: "Populer",
  },
  {
    id: 2,
    title: "Daftar Tugas",
    description: "Catat prioritas harian agar pekerjaan lebih terarah dan ringan.",
    route: "/tasks",
    badge: "Utama",
  },
  {
    id: 3,
    title: "Motivasi Harian",
    description: "Baca, ubah, dan simpan kalimat motivasi untuk hari ini.",
    route: "/motivation",
    badge: "Bisa diedit",
  },
  {
    id: 4,
    title: "Daftar Pengguna",
    description: "Lihat data nama dan email pengguna dari API eksternal.",
    route: "/users",
    badge: "API",
  },
  {
    id: 5,
    title: "Lokasi Saya",
    description: "Lihat lokasi perangkat, koordinat GPS, dan informasi alamat.",
    route: "/location",
    badge: "LBS",
  },
  {
    id: 6,
    title: "Pengaturan",
    description: "Atur nama tampilan dan preferensi tema aplikasi.",
    route: "/settings",
    badge: "Preferensi",
  },
  {
    id: 7,
    title: "Profil & Token",
    description: "Lihat data dari protected API, info token JWT, dan tes request tanpa token.",
    route: "/profile",
    badge: "Secure",
  },
  {
    id: 8,
    title: "Lampiran Materi",
    description: "Pilih dokumen belajar dari perangkat.",
    route: "/document-picker",
    badge: "File",
  },
  {
    id: 9,
    title: "Foto Sesi Fokus",
    description: "Ambil foto bukti sesi atau workspace.",
    route: "/camera",
    badge: "Kamera",
  },
  {
    id: 10,
    title: "Informasi Baterai",
    description: "Melihat persentase baterai jika didukung perangkat dan browser",
    route: "/battery",
    badge: "NEW",
  },
  {
    id: 11,
    title: "Daily Diary",
    description: "Catat awal sorotan, cerita, dan refleksi harianmu.",
    route: "/diary",
    badge: "Awal sorotan",
  },
  {
    id: 12,
    title: "Pengaturan Notifikasi",
    description: "Aktifkan atau batalkan pengingat harian FocusMate.",
    route: "/pengingat",
    badge: "Pengingat",
  },
];

export default function HomeScreen() {
  const router = useRouter();
  const { signOut } = useAuth();
  const { displayName } = useUser();

  const handleOpenFeature = useCallback(
    (route: string) => {
      router.push(route as Parameters<typeof router.push>[0]);
    },
    [router]
  );

  const handleLogout = async () => {
    await signOut();
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          <View style={styles.logoWrapper}>
            <Image
              source={require("@/assets/images/logo.png")}
              style={styles.logo}
              resizeMode="contain"
            />
          </View>

          <Text style={styles.title}>FocusMate</Text>
          <Text style={styles.description}>Halo, {displayName}</Text>

          <View style={styles.subtitleBadge}>
            <Text style={[styles.subtitle, { letterSpacing: 1 }]}>
              Produktivitas & Fokus Tanpa Distraksi
            </Text>
          </View>

          <Text style={styles.description}>
            Atur tugas, kelola waktu, dan tingkatkan fokus dalam satu aplikasi elegan.
          </Text>

          <View style={styles.bannerCard}>
            <View>
              <Text style={styles.bannerTitle}>Status Hari Ini</Text>
              <Text style={styles.bannerSubtitle}>Siap tingkatkan produktivitasmu?</Text>
            </View>
            <View style={styles.bannerDot} />
          </View>

          <Text style={styles.sectionTitle}>Fitur Utama</Text>

          <View style={styles.featureList}>
            {focusFeatures.map((item) => (
              <FeatureCard
                key={item.id}
                item={item}
                onPress={handleOpenFeature}
              />
            ))}
          </View>

          <Pressable
            style={[styles.primaryButton, { marginTop: 20 }]}
            onPress={handleLogout}
            accessibilityRole="button"
            accessibilityLabel="Keluar dari akun"
            accessibilityHint="Mengakhiri sesi login saat ini"
          >
            <Text style={styles.primaryButtonText}>Keluar</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}