
import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import userLogo from "../assets/user.jpg";
import {
  FaFacebook,
  FaLinkedin,
  FaGithub,
  FaInstagram
} from "react-icons/fa";
import { Link } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { setUser } from "../redux/authSlice";
import TotalProperty from "../components/TotalProperty";
import { api } from "../lib/api";

const Profile = () => {
  const dispatch = useDispatch();

  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const { user } = useSelector(store => store.auth);

  const [input, setInput] = useState({
    firstName: user?.firstName || "",
    lastName: user?.lastName || "",
    occupation: user?.occupation || "",
    bio: user?.bio || "",
    facebook: user?.facebook || "",
    linkedin: user?.linkedin || "",
    github: user?.github || "",
    instagram: user?.instagram || "",
    file: null
  });

  const changeEventHandler = (e) => {
    const { name, value } = e.target;

    setInput((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const changeFileHandler = (e) => {
    setInput((prev) => ({
      ...prev,
      file: e.target.files?.[0] || null
    }));
  };

  const submitHandler = async (e) => {
    e.preventDefault();

    const formData = new FormData();

    formData.append("firstName", input.firstName);
    formData.append("lastName", input.lastName);
    formData.append("bio", input.bio);
    formData.append("occupation", input.occupation);
    formData.append("facebook", input.facebook);
    formData.append("linkedin", input.linkedin);
    formData.append("instagram", input.instagram);
    formData.append("github", input.github);

    if (input?.file) {
      formData.append("file", input.file);
    }

    try {
      setLoading(true);

      const res = await api.put(
        "/api/v1/user/profile/update",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data"
          }
        }
      );

      if (res.data.success) {
        setOpen(false);
        toast.success(res.data.message);
        dispatch(setUser(res.data.user));

        // Keep the saved user data synchronized locally.
        localStorage.setItem(
          "tb_user",
          JSON.stringify(res.data.user)
        );
      }

    } catch (error) {
      console.log(error);

      toast.error(
        error.response?.data?.message || "Unable to update profile."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pt-16 md:pt-16 md:min-h-screen">

      <div className="max-w-6xl mx-auto mt-4 px-4 md:px-6">

        {/* Profile Card */}
        <div className="card bg-base-100/70 backdrop-blur border border-base-200 shadow-xl mx-0">

          <div className="card-body p-6 md:p-10 md:flex-row flex-col gap-10">

            {/* Profile Image Section */}
            <div className="flex flex-col items-center justify-center md:w-[400px]">

              <div className="avatar">
                <div className="w-40 rounded-full ring ring-primary/70 ring-offset-2 ring-offset-base-100">

                  <img
                    src={
                      user?.photoUrl && user.photoUrl.trim() !== ""
                        ? `${user.photoUrl}?t=${Date.now()}`
                        : userLogo
                    }
                    alt="profile"
                  />

                </div>
              </div>

              <h1 className="text-center font-semibold text-xl text-base-content/80 my-3">
                {user?.occupation || "Mern Stack Developer"}
              </h1>

              {/* Social Links */}
              <div className="flex gap-4 items-center">

                <Link
                  to={user?.facebook || "#"}
                  target={user?.facebook ? "_blank" : undefined}
                  className="btn btn-ghost btn-circle hover:btn-primary"
                >
                  <FaFacebook className="w-5 h-5" />
                </Link>

                <Link
                  to={user?.linkedin || "#"}
                  target={user?.linkedin ? "_blank" : undefined}
                  className="btn btn-ghost btn-circle hover:btn-primary"
                >
                  <FaLinkedin className="w-5 h-5" />
                </Link>

                <Link
                  to={user?.github || "#"}
                  target={user?.github ? "_blank" : undefined}
                  className="btn btn-ghost btn-circle hover:btn-primary"
                >
                  <FaGithub className="w-5 h-5" />
                </Link>

                <Link
                  to={user?.instagram || "#"}
                  target={user?.instagram ? "_blank" : undefined}
                  className="btn btn-ghost btn-circle hover:btn-primary"
                >
                  <FaInstagram className="w-5 h-5" />
                </Link>

              </div>
            </div>

            {/* Profile Information Section */}
            <div className="w-full">

              <h1 className="font-extrabold text-center md:text-start text-3xl md:text-4xl mb-7">
                Welcome {user?.firstName}!
              </h1>

              <p className="mb-2">
                <span className="font-semibold">Email : </span>
                {user?.email}
              </p>

              <div className="flex flex-col gap-2 items-start justify-start my-5">

                <span className="label">
                  <span className="label-text font-semibold">
                    About Me
                  </span>
                </span>

                <p className="rounded-2xl p-6 border border-base-200 bg-base-200/40">
                  {user?.bio ||
                    "I'm a passionate web developer and content creator focused on frontend technologies. When I'm not coding, you can find me writing about tech, hiking, or experimenting with new recipes."}
                </p>

              </div>

              {/* Edit Profile Button */}
              <button
                className="btn btn-primary"
                onClick={() => setOpen(true)}
              >
                Edit Profile
              </button>

            </div>

          </div>
        </div>
      </div>

      {/* Edit Profile Modal */}
      <div
        className={`modal ${open ? "modal-open" : ""}`}
        role="dialog"
      >

        <div className="modal-box w-full max-w-2xl">

          <h3 className="font-bold text-xl text-center">
            Edit Profile
          </h3>

          <p className="py-1 text-center text-base-content/70">
            Make changes to your profile here.
          </p>

          <div className="grid gap-4 py-4">

            {/* First Name and Last Name */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

              <div>
                <span className="label">
                  <span className="label-text">First Name</span>
                </span>

                <input
                  id="firstName"
                  name="firstName"
                  value={input.firstName}
                  onChange={changeEventHandler}
                  placeholder="First Name"
                  type="text"
                  className="input input-bordered w-full"
                />
              </div>

              <div>
                <span className="label">
                  <span className="label-text">Last Name</span>
                </span>

                <input
                  id="lastName"
                  name="lastName"
                  value={input.lastName}
                  onChange={changeEventHandler}
                  placeholder="Last Name"
                  type="text"
                  className="input input-bordered w-full"
                />
              </div>

            </div>

            {/* Facebook and Instagram */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

              <div>
                <span className="label">
                  <span className="label-text">Facebook</span>
                </span>

                <input
                  id="facebook"
                  name="facebook"
                  value={input.facebook}
                  onChange={changeEventHandler}
                  placeholder="Enter a URL"
                  className="input input-bordered w-full"
                />
              </div>

              <div>
                <span className="label">
                  <span className="label-text">Instagram</span>
                </span>

                <input
                  id="instagram"
                  name="instagram"
                  value={input.instagram}
                  onChange={changeEventHandler}
                  placeholder="Enter a URL"
                  className="input input-bordered w-full"
                />
              </div>

            </div>

            {/* LinkedIn and GitHub */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

              <div>
                <span className="label">
                  <span className="label-text">LinkedIn</span>
                </span>

                <input
                  id="linkedin"
                  name="linkedin"
                  value={input.linkedin}
                  onChange={changeEventHandler}
                  placeholder="Enter a URL"
                  className="input input-bordered w-full"
                />
              </div>

              <div>
                <span className="label">
                  <span className="label-text">GitHub</span>
                </span>

                <input
                  id="github"
                  name="github"
                  value={input.github}
                  onChange={changeEventHandler}
                  placeholder="Enter a URL"
                  className="input input-bordered w-full"
                />
              </div>

            </div>

            {/* Description */}
            <div>

              <span className="label">
                <span className="label-text">Description</span>
              </span>

              <textarea
                id="bio"
                value={input.bio}
                onChange={changeEventHandler}
                name="bio"
                placeholder="Enter a description"
                className="textarea textarea-bordered w-full min-h-28"
              />

            </div>

            {/* Profile Picture */}
            <div>

              <span className="label">
                <span className="label-text">Picture</span>
              </span>

              <input
                id="file"
                type="file"
                accept="image/*"
                onChange={changeFileHandler}
                className="file-input file-input-bordered w-full max-w-xs"
              />

            </div>

          </div>

          {/* Modal Actions */}
          <div className="modal-action">

            <button
              className="btn btn-ghost"
              onClick={() => setOpen(false)}
            >
              Cancel
            </button>

            {loading ? (

              <button className="btn btn-primary" disabled>
                <Loader2 className="mr-2 w-4 h-4 animate-spin" />
                Please wait
              </button>

            ) : (

              <button
                className="btn btn-primary"
                onClick={submitHandler}
              >
                Save Changes
              </button>

            )}

          </div>

        </div>

        <div
          className="modal-backdrop"
          onClick={() => setOpen(false)}
        />

      </div>

      {/* Total Property Section */}
      <TotalProperty />

    </div>
  );
};

export default Profile;
