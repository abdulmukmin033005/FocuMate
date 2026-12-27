import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

interface User {
  id: number;
  name: string;
  email: string;
}

export default function UserList() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("https://jsonplaceholder.typicode.com/users")
      .then((response) => {
        if (!response.ok) {
          throw new Error("Gagal mengambil data");
        }
        return response.json();
      })
      .then((data: User[]) => {
        setUsers(data);
      })
      .catch((error) => {
        console.error("Error:", error);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title} accessibilityRole="header">Daftar Pengguna</Text>
      <Text style={styles.subtitle}>
        Data nama dan email dari API
      </Text>

      {loading ? (
        <ActivityIndicator
          size="large"
          color="#2563eb"
          accessibilityLabel="Memuat daftar pengguna"
        />
      ) : (
        users.map((user) => (
          <View
            style={styles.card}
            key={user.id}
            accessible
            accessibilityLabel={`${user.name}, ${user.email}`}
          >
            <Text style={styles.name}>{user.name}</Text>
            <Text style={styles.email}>{user.email}</Text>
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f1f5f9",
    padding: 20,
  },
  title: {
    fontSize: 25,
    fontWeight: "bold",
    marginBottom: 8,
    color: "#1e293b",
  },
  subtitle: {
    fontSize: 14,
    color: "#64748b",
    marginBottom: 20,
  },
  card: {
    backgroundColor: "#ffffff",
    padding: 18,
    borderRadius: 12,
    marginBottom: 15,
    elevation: 3,
  },
  name: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#2563eb",
    marginBottom: 8,
  },
  email: {
    fontSize: 14,
    color: "#475569",
  },
});