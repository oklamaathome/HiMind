import React from "react";

import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

/* =========================
   GLOBAL COMPONENTS
========================= */

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ChatBot from "./components/Chatbot";
import FloatingBlobs from "./components/FloatingBlobs";

/* =========================
   PAGES
========================= */

import Home from "./pages/Home";
import About from "./pages/About";
import Professionals from "./pages/Professionals";
import Categories from "./pages/Categories";
import Anxiety from "./pages/categories/Anxiety";
import Depression from "./pages/categories/Depression";
import OCD from "./pages/categories/OCD";
import PTSD from "./pages/categories/PTSD";
import BlogDetail from "./pages/BlogDetail";
import Dashboard from "./pages/Dashboard";
import Search from "./components/Search";

/* =========================
   SERVICE PAGE
========================= */

import ServicePage from "./pages/ServicePage";

/* =========================
   TEST SYSTEM
========================= */

import Test from "./pages/Test";
import TestQuiz from "./tests/TestQuiz";
import Result from "./tests/Result";

/* =========================
   FORMS
========================= */

import AuthForm from "./forms/AuthForm";
import BookSession from "./forms/BookSession";
import BookConsultation from "./forms/BookConsultation";
import ProfessionalLogin from "./forms/ProfessionalLogin";

/* =========================
   PROTECTED ROUTE
========================= */

const ProtectedRoute = ({
  children,
}) => {

  const user =
    localStorage.getItem("user");

  if (!user) {

    return (
      <Navigate
        to="/auth"
        replace
      />
    );

  }

  return children;
};

function App() {

  return (

    <Router>

      {/* 🌿 GLOBAL BACKGROUND */}
      <FloatingBlobs />

      {/* 🌿 NAVBAR */}
      <Navbar />

      {/* 🤖 AI CHATBOT */}
      <ChatBot />

      <Routes>

        {/* =========================
            MAIN PAGES
        ========================= */}

        <Route
          path="/"
          element={<Home />}
        />

        <Route
          path="/about"
          element={<About />}
        />

        <Route
          path="/professionals"
          element={<Professionals />}
        />
        <Route path="/categories" element={<Categories />} />
        <Route path="/categories/anxiety" element={<Anxiety />} />
        <Route path="/categories/depression"element={<Depression />}/>
        <Route path="/categories/ocd" element={<OCD />}/>
        <Route path="/categories/ptsd"element={<PTSD />}/>
        <Route path="/blog/:slug" element={<BlogDetail />} />
        <Route path="/blog/:id" element={<BlogDetail />} />
     

        <Route
          path="/test"
          element={<Test />}
        />

        <Route
          path="/search"
          element={<Search />}
        />

        {/* =========================
            SERVICE PAGE
        ========================= */}

        <Route
          path="/services"
          element={
            <ProtectedRoute>
              <ServicePage />
            </ProtectedRoute>
          }
        />

        {/* =========================
            TEST SYSTEM
        ========================= */}

        <Route
          path="/test/:id"
          element={<TestQuiz />}
        />

        <Route
          path="/result"
          element={<Result />}
        />

        {/* =========================
            AUTH
        ========================= */}

        <Route
          path="/auth"
          element={<AuthForm />}
        />

        <Route
          path="/professional-login"
          element={
            <ProfessionalLogin />
          }
        />

        {/* =========================
            DASHBOARD
        ========================= */}

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        {/* =========================
            BOOKINGS
        ========================= */}

        <Route
          path="/book-session"
          element={
            <ProtectedRoute>
              <BookSession />
            </ProtectedRoute>
          }
        />

        <Route
          path="/book-consultation"
          element={
            <ProtectedRoute>
              <BookConsultation />
            </ProtectedRoute>
          }
        />

        {/* =========================
            404
        ========================= */}

        <Route
          path="*"
          element={
            <div
              style={{
                padding: "80px",
                textAlign: "center",
                fontFamily: "Poppins",
              }}
            >

              <h1>
                404 ❌
              </h1>

              <p>
                Page not found
              </p>

            </div>
          }
        />

      </Routes>

      {/* 🌿 FOOTER */}
      <Footer />

    </Router>

  );
}

export default App;