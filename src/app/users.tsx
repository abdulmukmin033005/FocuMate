import { useAuthGuard } from "../auth/useAuthGuard";
import UserList from "../components/UserList";

export default function UsersScreen() {
  useAuthGuard();

  return <UserList />;
}