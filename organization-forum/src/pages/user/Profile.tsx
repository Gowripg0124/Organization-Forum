import React, { useEffect, useState, useRef } from "react";
import { FaEdit, FaUserCircle } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { useLocation } from "react-router-dom";
import {
  getProfile,
  updateProfile,
  uploadAvatar,
  updatePassword,
} from "../../services/profile";

const Profile = () => {
  const [activeTab, setActiveTab] = useState<"profile" | "password">("profile");
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [originalProfile, setOriginalProfile] = useState<any>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const location = useLocation();
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [profileErrors, setProfileErrors] = useState({
    name: "",
    bio: "",
  });

  const [passwordErrors, setPasswordErrors] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/");
      return;
    }

    // Set active tab from query param
    const params = new URLSearchParams(location.search);
    const tab = params.get("tab");
    if (tab === "password") {
      setActiveTab("password");
    } else {
      setActiveTab("profile");
    }

    const fetchProfile = async () => {
      try {
        const data = await getProfile();
        setProfile(data);
        setOriginalProfile(data); // for cancel
      } catch (err) {
        console.error("Failed to fetch profile", err);
        navigate("/");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [navigate, location.search]);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setProfile((prev: any) => ({ ...prev, [name]: value }));
    setProfileErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setPasswordForm((prev) => ({ ...prev, [name]: value }));
    setPasswordErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleSave = async () => {
    const errors: any = {};
    if (!profile.name) errors.name = "Name is required";
    if (!profile.bio) errors.bio = "Bio is required";

    if (Object.keys(errors).length > 0) {
      setProfileErrors(errors);
      return;
    }

    try {
      const updatedUser = await updateProfile({
        name: profile.name,
        bio: profile.bio,
      });
      //Update localStorage.user with the new name
      const storedUser = JSON.parse(localStorage.getItem("user") || "{}");
      const newUser = { ...storedUser, name: updatedUser.name };
      localStorage.setItem("user", JSON.stringify(newUser));
      window.dispatchEvent(new Event("userUpdated"));
      setOriginalProfile(profile);
      setEditing(false);
    } catch (err) {
      console.error("Update failed", err);
    }
  };

  const handleUpdatePassword = async () => {
    const { currentPassword, newPassword, confirmPassword } = passwordForm;
    const errors: any = {};

    if (!currentPassword)
      errors.currentPassword = "Current password is required";
    if (!newPassword) errors.newPassword = "New password is required";
    if (!confirmPassword)
      errors.confirmPassword = "Confirm password is required";
    if (newPassword && confirmPassword && newPassword !== confirmPassword) {
      errors.confirmPassword = "Passwords do not match";
    }

    if (Object.keys(errors).length > 0) {
      setPasswordErrors(errors);
      return;
    }

    try {
      await updatePassword({ currentPassword, newPassword });
      alert("Password updated successfully.");
      setPasswordForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
      setPasswordErrors({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (err: any) {
      console.error("Password update failed", err);

      // Handle known backend error
      if (err.response?.data?.message === "Incorrect current password.") {
        setPasswordErrors((prev) => ({
          ...prev,
          currentPassword: "Incorrect current password",
        }));
      } else {
        alert(err.response?.data?.message || "Failed to update password.");
      }
    }
  };

  const handleCancel = () => {
    setProfile(originalProfile);
    setEditing(false);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const data = await uploadAvatar(file);
      setProfile({ ...profile, avatar_url: data.avatar_url });
    } catch (err) {
      console.error("Image upload failed", err);
    }
  };

  if (loading || !profile)
    return <div className="text-center mt-20">Loading...</div>;

  return (
    <div className="max-w-4xl mx-auto mt-10 bg-white shadow rounded overflow-hidden">
      {/* Banner */}
      <div className="h-40 bg-[#393939] relative">
        <div className="absolute left-6 -bottom-12 w-24 h-24">
          <div className="relative">
            {profile.avatar_url ? (
              <img
                src={profile.avatar_url}
                alt="Avatar"
                className="w-24 h-24 rounded-full border-4 border-white object-cover"
              />
            ) : (
              <FaUserCircle className="w-24 h-24 text-gray-400 bg-white rounded-full border-4 border-white" />
            )}
            <button
              className="absolute bottom-0 right-0 bg-white p-1 rounded-full shadow"
              onClick={() => fileInputRef.current?.click()}
            >
              <FaEdit className="text-gray-600 text-sm cursor-pointer" />
            </button>
            <input
              type="file"
              ref={fileInputRef}
              className="hidden"
              accept="image/*"
              onChange={handleImageUpload}
            />
          </div>
        </div>
      </div>
      {/* name, email & Joined at */}
      <div className="mt-16 px-6">
        <h2 className="text-2xl font-semibold">{profile.name}</h2>

        <div className="text-sm text-gray-600 flex flex-wrap items-center gap-4 mt-1">
          <span className="text-blue-600">{profile.email}</span>

          {profile.createdAt && (
            <span>Joined: {new Date(profile.createdAt).toLocaleString()}</span>
          )}
        </div>
      </div>{" "}
      {/* Tabs */}
      <div className="px-6 pt-10 border-b flex space-x-6 font-medium text-gray-600">
        <button
          onClick={() => setActiveTab("profile")}
          className={`pb-2 cursor-pointer ${
            activeTab === "profile"
              ? "border-b-2 border-blue-500 text-blue-600"
              : ""
          }`}
        >
          Profile
        </button>
        <button
          onClick={() => setActiveTab("password")}
          className={`pb-2 cursor-pointer ${
            activeTab === "password"
              ? "border-b-2 border-blue-500 text-blue-600"
              : ""
          }`}
        >
          Change Password
        </button>
      </div>
      {/* Tab Content */}
      <div className="px-6 pb-10 pt-6">
        {activeTab === "profile" && (
          <>
            <div className="flex justify-end items-center mb-6 gap-4">
              {!editing ? (
                <button
                  className="bg-blue-500 text-white px-4 py-2 rounded cursor-pointer"
                  onClick={() => setEditing(true)}
                >
                  Edit Profile
                </button>
              ) : (
                <div className="space-x-2">
                  <button
                    className="bg-gray-200 text-gray-700 px-4 py-2 rounded cursor-pointer"
                    onClick={handleCancel}
                  >
                    Cancel
                  </button>
                  <button
                    className="bg-blue-500 text-white px-4 py-2 rounded cursor-pointer"
                    onClick={handleSave}
                  >
                    Save Changes
                  </button>
                </div>
              )}
            </div>

            {/* Fields */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-gray-600">Name</label>
                <input
                  name="name"
                  value={profile.name || ""}
                  onChange={handleInputChange}
                  className={`border px-3 py-2 w-full rounded ${
                    editing ? "border-blue-500 bg-blue-50" : ""
                  }`}
                  disabled={!editing}
                  required
                />
                {profileErrors.name && (
                  <p className="text-red-500 text-sm mt-1">
                    {profileErrors.name}
                  </p>
                )}
              </div>
              <div>
                <label className="block text-sm text-gray-600">Email</label>
                <input
                  name="email"
                  value={profile.email || ""}
                  className="border px-3 py-2 w-full rounded"
                  disabled
                />
              </div>
            </div>

            <div className="mt-4">
              <label className="block text-sm text-gray-600">Bio</label>
              <textarea
                name="bio"
                value={profile.bio || ""}
                onChange={handleInputChange}
                className={`border px-3 py-2 w-full rounded ${
                  editing ? "border-blue-500 bg-blue-50" : ""
                }`}
                disabled={!editing}
                required
              />
              {profileErrors.bio && (
                <p className="text-red-500 text-sm mt-1">{profileErrors.bio}</p>
              )}
            </div>
          </>
        )}

        {activeTab === "password" && (
          <div className="max-w-md space-y-4">
            {profile.passwordUpdatedAt && (
              <p className="text-sm text-blue-500 mb-4">
                Password last updated:{" "}
                {new Date(profile.passwordUpdatedAt).toLocaleString()}
              </p>
            )}
            <div className="relative">
              <label className="block text-sm text-gray-600">
                Current Password
              </label>
              <input
                name="currentPassword"
                type={showPassword.current ? "text" : "password"}
                className="border px-3 py-2 w-full rounded"
                required
                value={passwordForm.currentPassword}
                onChange={handlePasswordChange}
              />
              <button
                type="button"
                onClick={() =>
                  setShowPassword((prev) => ({
                    ...prev,
                    current: !prev.current,
                  }))
                }
                className="absolute right-2 top-8 text-sm text-blue-600"
              >
                {showPassword.current ? "Hide" : "Show"}
              </button>
              {passwordErrors.currentPassword && (
                <p className="text-red-500 text-sm mt-1">
                  {passwordErrors.currentPassword}
                </p>
              )}
            </div>
            <div className="relative">
              <label className="block text-sm text-gray-600">
                New Password
              </label>
              <input
                name="newPassword"
                type={showPassword.new ? "text" : "password"}
                className="border px-3 py-2 w-full rounded"
                required
                value={passwordForm.newPassword}
                onChange={handlePasswordChange}
              />
              <button
                type="button"
                onClick={() =>
                  setShowPassword((prev) => ({
                    ...prev,
                    new: !prev.new,
                  }))
                }
                className="absolute right-2 top-8 text-sm text-blue-600"
              >
                {showPassword.new ? "Hide" : "Show"}
              </button>
              {passwordErrors.newPassword && (
                <p className="text-red-500 text-sm mt-1">
                  {passwordErrors.newPassword}
                </p>
              )}
            </div>
            <div className="relative">
              <label className="block text-sm text-gray-600">
                Confirm Password
              </label>
              <input
                name="confirmPassword"
                type={showPassword.confirm ? "text" : "password"}
                className="border px-3 py-2 w-full rounded"
                required
                value={passwordForm.confirmPassword}
                onChange={handlePasswordChange}
              />
              <button
                type="button"
                onClick={() =>
                  setShowPassword((prev) => ({
                    ...prev,
                    confirm: !prev.confirm,
                  }))
                }
                className="absolute right-2 top-8 text-sm text-blue-600"
              >
                {showPassword.confirm ? "Hide" : "Show"}
              </button>
              {passwordErrors.confirmPassword && (
                <p className="text-red-500 text-sm mt-1">
                  {passwordErrors.confirmPassword}
                </p>
              )}
            </div>
            <div className="flex justify-end">
              <button
                className="bg-blue-500 text-white px-4 py-2 rounded"
                onClick={handleUpdatePassword}
              >
                Update Password
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;
