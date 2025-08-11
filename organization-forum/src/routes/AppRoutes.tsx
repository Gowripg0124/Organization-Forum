import { Routes, Route } from "react-router-dom";
import Home from "../pages/Home";
import Profile from "../pages/user/Profile";
// import Login from '../pages/Login';
// import Signup from '../pages/Signup';
import ForgotPassword from "../pages/auth/ForgotPassword";
import ResetPassword from "../pages/auth/ResetPassword";
import Questions from "../pages/question/QuestionList";
import CreateQuestions from "../pages/question/AddQuestion";
import Tags from "../pages/tags/TagList";
import QuestionDetail from "../pages/question/QuestionDetail";
import SavedItems from "../pages/SavedItems";

const AppRoutes = () => {
  return (
    <Routes>
      <Route>
        <Route path="/" element={<Home />} />
        {/* <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} /> */}
        <Route path="/profile" element={<Profile />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        {/* This includes the dynamic token in the route */}
        <Route path="/reset-password/:token" element={<ResetPassword />} />
        <Route path="/questions" element={<Questions />} />
        <Route path="/questions/create" element={<CreateQuestions />} />
        <Route path="/tags" element={<Tags />} />
        <Route path="/questions/:id/:slug" element={<QuestionDetail />} />
        <Route path="/saves" element={<SavedItems />} />
      </Route>
    </Routes>
  );
};

export default AppRoutes;
