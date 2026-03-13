import { useSelector } from "react-redux";
import { getAccessToken } from "../utils/storage";

const useAuth = () => {
  const auth = useSelector((state) => state.auth);
  const token = getAccessToken();

  return {
    user: auth.user,
    isAuthenticated: auth.isAuthenticated,
    loading: auth.loading,
    token,
    isLoggedIn: !!token && auth.isAuthenticated,
  };
};

export default useAuth;
