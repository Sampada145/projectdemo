import React from "react";
import { Routes, Route } from "react-router-dom";

// AUTH
import Login from "../auth/Login";
import Register from "../auth/Register";
import ForgotPassword from "../auth/ForgotPassword";
import ResetPassword from "../auth/ResetPassword";

// USER PAGES
import UserDashboard from "../user/pages/UserDashboard";
import Courses from "../user/pages/Courses";
import MyCourses from "../user/pages/MyCourses";
import Cart from "../user/pages/Cart";
import Checkout from "../user/pages/Checkout";
import UserProfile from "../user/pages/UserProfile";
import CourseDetails from "../user/pages/CourseDetails";

// ADMIN PAGES
import AdminDashboard from "../admin/pages/AdminDashboard";
import AddCourse from "../admin/pages/AddCourse";
import ManageCourses from "../admin/pages/ManageCourses";
import Students from "../admin/pages/Students";
import AdminOrders from "../admin/pages/AdminOrders";
import ManageTeachers from "../admin/pages/ManageTeachers";
import AdminLectures from "../admin/pages/AdminLectures";



//  LAYOUTS
import UserLayout from "../user/layout/UserLayout";
import AdminLayout from "../admin/layout/AdminLayout"; 
import Wishlist from "../user/pages/Wishlist";

// Teches
import TeacherLayout from "../teacher/layout/TeacherLayout";
import TeacherDashboard from "../teacher/pages/TeacherDashboard";
import TeacherCourses from "../teacher/pages/TeacherCourses";
import TeacherStudents from "../teacher/pages/TeacherStudents";
import TeacherLectures from "../teacher/pages/TeacherLectures";
import TeacherAttendance from "../teacher/pages/TeacherAttendance";

function AppRoutes() {

  return (
    <Routes>

      {/* AUTH */}
      <Route path="/" element={<Login />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />

      {/* 🔵 USER ROUTES (WITH LAYOUT) */}
      <Route path="/user/dashboard" element={
        <UserLayout>
          <UserDashboard />
        </UserLayout>
      } />

      <Route path="/user/courses" element={
        <UserLayout>
          <Courses />
        </UserLayout>
      } />

      <Route path="/user/my-courses" element={
        <UserLayout>
          <MyCourses />
        </UserLayout>
      } />

      <Route path="/cart" element={
        <UserLayout>
          <Cart />
        </UserLayout>
      } />

      <Route path="/checkout" element={
        <UserLayout>
          <Checkout />
        </UserLayout>
      } />

      {/* 🔴 ADMIN ROUTES (WITH LAYOUT) */}
      <Route path="/admin/dashboard" element={
        <AdminLayout>
          <AdminDashboard />
        </AdminLayout>
      } />

      <Route path="/admin/addCourse" element={
        <AdminLayout>
          <AddCourse />
        </AdminLayout>
      } />

      <Route path="/admin/manage-courses" element={
        <AdminLayout>
          <ManageCourses />
        </AdminLayout>
      } />

      <Route path="/admin/students" element={
        <AdminLayout>
          <Students />
        </AdminLayout>
      } />

      <Route path="/admin/orders" element={
        <AdminLayout>
          <AdminOrders />
        </AdminLayout>
      } />

      <Route path="/user/profile" element={
  <UserLayout>
    <UserProfile />
  </UserLayout>
} />

<Route path="/admin/teachers" element={
  <AdminLayout>
    <ManageTeachers />
  </AdminLayout>
} />

<Route path="/user/wishlist" element={
  <UserLayout>
    <Wishlist />
  </UserLayout>
} />

<Route path="/teacher/dashboard" element={
  <TeacherLayout>
    <TeacherDashboard />
  </TeacherLayout>
} />

<Route path="/teacher/courses" element={
  <TeacherLayout>
    <TeacherCourses />
  </TeacherLayout>
} />

<Route
  path="/teacher/students"
  element={
    <TeacherLayout>
      <TeacherStudents />
    </TeacherLayout>
  }/>

<Route
  path="/teacher/batch/:batchId/lectures"
  element={
    <TeacherLayout>
      <TeacherLectures />
    </TeacherLayout>
  }/>

<Route
  path="/teacher/batch/:batchId/attendance"
  element={
    <TeacherLayout>
      <TeacherAttendance />
    </TeacherLayout>
  }/>

<Route
  path="/user/course/:courseId/batch/:batchId"
  element={
    <UserLayout>
      <CourseDetails />
    </UserLayout>
  }/>
<Route
  path="/admin/lectures"
  element={
    <AdminLayout>
      <AdminLectures />
    </AdminLayout>
  }
/>
    </Routes>
  );
}

export default AppRoutes;