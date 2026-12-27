import { CameraType, CameraView, useCameraPermissions } from "expo-camera";
import { useRouter } from "expo-router";
import { useRef, useState } from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { useAuthGuard } from "../auth/useAuthGuard";

export default function CameraScreen() {
  const router = useRouter();
  useAuthGuard();

  const [facing, setFacing] = useState<CameraType>("back");
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView>(null);

  function toggleFacing() {
    setFacing((prev) => (prev === "back" ? "front" : "back"));
  }

  async function takePicture() {
    const photo = await cameraRef.current?.takePictureAsync();
    if (photo) setPhotoUri(photo.uri);
  }

  if (!permission) {
    return <View style={styles.center}><Text>Memeriksa permission kamera...</Text></View>;
  }

  if (!permission.granted) {
    return (
      <View style={styles.center}>
        <Text>Aplikasi membutuhkan akses kamera</Text>
        <Pressable style={styles.button} onPress={requestPermission}>
          <Text style={styles.buttonText}>Izinkan Kamera</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      {photoUri ? (
        <View style={{ flex: 1 }}>
          <Image source={{ uri: photoUri }} style={{ flex: 1 }} />
          <Pressable style={styles.button} onPress={() => setPhotoUri(null)}>
            <Text style={styles.buttonText}>Foto Ulang</Text>
          </Pressable>
        </View>
      ) : (
        <CameraView ref={cameraRef} style={{ flex: 1 }} facing={facing}>
          <View style={styles.controls}>
            <Pressable style={styles.button} onPress={toggleFacing}>
              <Text style={styles.buttonText}>Ganti Kamera</Text>
            </Pressable>
            <Pressable style={styles.button} onPress={takePicture}>
              <Text style={styles.buttonText}>Ambil Foto</Text>
            </Pressable>
          </View>
        </CameraView>
      )}
      <Pressable onPress={() => router.back()} style={styles.back}>
        <Text style={styles.buttonText}>Kembali</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12 },
  controls: { flex: 1, flexDirection: "row", alignItems: "flex-end", justifyContent: "space-around", padding: 24 },
  button: { backgroundColor: "#2563EB", padding: 14, borderRadius: 10, margin: 8 },
  buttonText: { color: "#fff", fontWeight: "bold" },
  back: { backgroundColor: "#0F172A", padding: 14, alignItems: "center" },
});
