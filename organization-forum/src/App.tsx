// import Home from "./pages/Home";
import Layout from "./layouts/Layout";
import AppRoutes from "./routes/AppRoutes";
import { ToastContainer } from "react-toastify";

function App() {
  return (
    <Layout>
      <ToastContainer />
      {/* <Home /> */}
      <AppRoutes />
    </Layout>
  );
}

export default App;
