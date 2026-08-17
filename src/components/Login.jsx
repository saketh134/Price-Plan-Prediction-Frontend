import { useState } from "react";

import {
  BrainCircuit,
  Phone,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  User,
  Shield,
  BarChart3,
  Target,
} from "lucide-react";

import { getCustomer } from "../services/api";


// =========================================================
// PERMANENT ADMIN LOGIN
// =========================================================

const ADMIN_USERNAME = "admin";
const ADMIN_PASSWORD = "admin123";


// =========================================================
// LOGIN COMPONENT
// =========================================================

function Login({ onLogin }) {

  const [role, setRole] = useState("customer");

  const [phone, setPhone] = useState("");

  const [adminUsername, setAdminUsername] = useState("");

  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");


  // =========================================================
  // HANDLE LOGIN
  // =========================================================

  async function handleSubmit(event) {

    event.preventDefault();

    setError("");


    // =======================================================
    // CUSTOMER LOGIN
    // =======================================================

    if (role === "customer") {

      const cleanPhone = phone
        .trim()
        .replace(/\s+/g, "");


      if (!cleanPhone) {

        setError(
          "Please enter your phone number."
        );

        return;
      }


      console.log(
        "Searching customer:",
        cleanPhone
      );


      try {

        setLoading(true);


        // ---------------------------------------------------
        // GET CUSTOMER FROM BACKEND
        // ---------------------------------------------------

        const customer =
          await getCustomer(cleanPhone);


        console.log(
          "CUSTOMER FOUND:",
          customer
        );


        // ---------------------------------------------------
        // CUSTOMER LOGIN SUCCESS
        // ---------------------------------------------------

        onLogin({

          ...customer,

          role: "customer",

          phone_number:
            customer?.phone_number ||
            customer?.phone ||
            cleanPhone,

        });


      } catch (error) {

        console.error(
          "CUSTOMER LOGIN ERROR:",
          error
        );


        const errorMessage =
          error?.message || "";


        if (
          errorMessage
            .toLowerCase()
            .includes("not found")
        ) {

          setError(
            "Phone number not found in the dataset."
          );

        } else {

          setError(
            "Unable to connect to the backend. Please make sure FastAPI is running."
          );

        }


      } finally {

        setLoading(false);

      }


      return;

    }


    // =======================================================
    // ADMIN LOGIN
    // =======================================================

    if (role === "admin") {


      // -----------------------------------------------------
      // USERNAME VALIDATION
      // -----------------------------------------------------

      if (!adminUsername.trim()) {

        setError(
          "Please enter admin username."
        );

        return;
      }


      // -----------------------------------------------------
      // PASSWORD VALIDATION
      // -----------------------------------------------------

      if (!password) {

        setError(
          "Please enter admin password."
        );

        return;
      }


      // -----------------------------------------------------
      // CHECK ADMIN CREDENTIALS
      // -----------------------------------------------------

      const enteredUsername =
        adminUsername.trim();


      const validUsername =
        enteredUsername ===
        ADMIN_USERNAME;


      const validPassword =
        password ===
        ADMIN_PASSWORD;


      if (
        validUsername &&
        validPassword
      ) {

        console.log(
          "================================="
        );

        console.log(
          "ADMIN LOGIN SUCCESS"
        );

        console.log(
          "ADMIN USERNAME:",
          ADMIN_USERNAME
        );

        console.log(
          "================================="
        );


        // ---------------------------------------------------
        // SEND ADMIN INFORMATION TO APP.JSX
        // ---------------------------------------------------

        onLogin({

          role: "admin",

          username:
            ADMIN_USERNAME,

          isAdmin: true,

          admin: true,

        });


      } else {

        console.error(
          "INVALID ADMIN LOGIN"
        );


        setError(
          "Invalid admin username or password."
        );

      }

    }

  }


  // =========================================================
  // RENDER
  // =========================================================

  return (

    <div
      className="
        login-background
        min-h-screen
        lg:grid
        lg:grid-cols-2
      "
    >


      {/* =====================================================
          LEFT SIDE
      ===================================================== */}

      <section
        className="
          login-brand
          hidden
          p-12
          text-white
          lg:flex
          lg:flex-col
          lg:justify-between
          xl:p-14
        "
      >


        {/* ===================================================
            BRAND
        =================================================== */}

        <div
          className="
            flex
            items-center
            gap-3
          "
        >

          <div
            className="
              flex
              h-12
              w-12
              items-center
              justify-center
              rounded-2xl
              bg-white/10
            "
          >

            <BrainCircuit
              size={25}
            />

          </div>


          <div>

            <h1
              className="
                text-2xl
                font-extrabold
              "
            >
              TariffSmart
            </h1>


            <p
              className="
                text-xs
                text-purple-200
              "
            >
              Smart Plans • Maximum Savings
            </p>

          </div>

        </div>


        {/* ===================================================
            HERO CONTENT
        =================================================== */}

        <div
          className="
            max-w-4xl
          "
        >


          {/* AI BADGE */}

          <div
            className="
              premium-badge
            "
          >

            <BrainCircuit
              size={13}
            />

            AI POWERED TELECOM ANALYTICS

          </div>


          {/* MAIN HEADING */}

          <h2
            className="
              mt-7
              text-5xl
              font-extrabold
              leading-tight
            "
          >

            Your usage.

            <span
              className="
                block
                text-purple-300
              "
            >
              Your best plan.
            </span>

          </h2>


          {/* DESCRIPTION */}

          <p
            className="
              mt-6
              max-w-2xl
              text-sm
              leading-7
              text-purple-100/70
            "
          >
            Analyze actual customer usage
            and discover the most suitable
            tariff plans.
          </p>


          {/* =================================================
              FEATURES + TWO VISUAL CARDS
          ================================================= */}

          <div
            className="
              login-feature-area
            "
          >


            {/* =================================================
                LEFT FEATURE LIST
            ================================================= */}

            <div
              className="
                login-feature-list
              "
            >

              <Feature
                icon={
                  <BarChart3
                    size={20}
                  />
                }
                title="Usage Intelligence"
                text="Analyze actual customer usage."
              />


              <Feature
                icon={
                  <Target
                    size={20}
                  />
                }
                title="Top 3 Recommendations"
                text="Find suitable tariff plans."
              />


              <Feature
                icon={
                  <ShieldCheck
                    size={20}
                  />
                }
                title="Dataset Verification"
                text="Only existing customers are analyzed."
              />

            </div>


            {/* =================================================
                TWO VISUAL CARDS
            ================================================= */}

            <div
              className="
                login-visual-cards
              "
            >


              {/* =================================================
                  CARD 1 — STAR + PODIUM
              ================================================= */}

              <div
                className="
                  login-visual-card
                "
              >

                <div
                  className="
                    recommendation-illustration
                  "
                >

                  {/* STAR */}

                  <div
                    className="
                      recommendation-star
                    "
                  >
                    ★
                  </div>


                  {/* HORIZONTAL LINES */}

                  <div
                    className="
                      recommendation-lines
                    "
                  >

                    <span></span>

                    <span></span>

                  </div>


                  {/* PODIUM */}

                  <div
                    className="
                      recommendation-podium
                    "
                  >

                    {/* NUMBER 2 */}

                    <div
                      className="
                        podium-column
                        podium-column-left
                      "
                    >

                      <span>
                        2
                      </span>

                    </div>


                    {/* NUMBER 1 */}

                    <div
                      className="
                        podium-column
                        podium-column-center
                      "
                    >

                      <span>
                        1
                      </span>

                    </div>


                    {/* NUMBER 3 */}

                    <div
                      className="
                        podium-column
                        podium-column-right
                      "
                    >

                      <span>
                        3
                      </span>

                    </div>

                  </div>

                </div>

              </div>


              {/* =================================================
                  CARD 2 — CLOUD + DATABASE + CHECK
              ================================================= */}

              <div
                className="
                  login-visual-card
                "
              >

                <div
                  className="
                    cloud-database-illustration
                  "
                >


                  {/* =================================================
                      CLOUD
                  ================================================= */}

                  <div
                    className="
                      cloud-shape
                    "
                  >

                    <div
                      className="
                        cloud-circle
                        cloud-circle-one
                      "
                    ></div>


                    <div
                      className="
                        cloud-circle
                        cloud-circle-two
                      "
                    ></div>


                    <div
                      className="
                        cloud-base
                      "
                    ></div>

                  </div>


                  {/* =================================================
                      DATABASE
                  ================================================= */}

                  <div
                    className="
                      database-shape
                    "
                  >

                    <div
                      className="
                        database-top
                      "
                    ></div>


                    <div
                      className="
                        database-middle
                      "
                    ></div>


                    <div
                      className="
                        database-bottom
                      "
                    ></div>

                  </div>


                  {/* =================================================
                      GREEN CHECK
                  ================================================= */}

                  <div
                    className="
                      database-check
                    "
                  >

                    <span>
                      ✓
                    </span>

                  </div>

                </div>

              </div>


            </div>

          </div>

        </div>


        {/* ===================================================
            FOOTER
        =================================================== */}

        <p
          className="
            text-xs
            text-purple-200/50
          "
        >
          TariffSmart • Customer Intelligence Platform
        </p>


      </section>


      {/* =====================================================
          RIGHT SIDE
      ===================================================== */}

      <section
        className="
          flex
          min-h-screen
          items-center
          justify-center
          p-5
          sm:p-10
        "
      >

        <div
          className="
            login-panel
            w-full
            max-w-md
            p-8
          "
        >


          {/* =================================================
              HEADER
          ================================================= */}

          <div
            className="
              mb-7
            "
          >

            <div
              className="
                icon-box
                mb-5
              "
            >

              <ShieldCheck
                size={23}
              />

            </div>


            <h2
              className="
                text-3xl
                font-extrabold
                text-slate-900
              "
            >
              Welcome back
            </h2>


            <p
              className="
                mt-2
                text-sm
                text-slate-500
              "
            >
              Sign in to continue to TariffSmart.
            </p>

          </div>


          {/* =================================================
              ROLE SELECTION
          ================================================= */}

          <div
            className="
              mb-7
              grid
              grid-cols-2
              gap-3
            "
          >


            {/* CUSTOMER */}

            <button
              type="button"
              onClick={() => {

                setRole("customer");

                setError("");

                setPassword("");

              }}
              className={`
                role-button
                ${
                  role === "customer"
                    ? "role-active"
                    : ""
                }
              `}
            >

              <User
                size={18}
              />

              <span>

                <strong>
                  Customer
                </strong>

                <small>
                  No password required
                </small>

              </span>

            </button>


            {/* ADMIN */}

            <button
              type="button"
              onClick={() => {

                setRole("admin");

                setError("");

              }}
              className={`
                role-button
                ${
                  role === "admin"
                    ? "role-active"
                    : ""
                }
              `}
            >

              <Shield
                size={18}
              />

              <span>

                <strong>
                  Admin
                </strong>

                <small>
                  Password required
                </small>

              </span>

            </button>

          </div>


          {/* =================================================
              FORM
          ================================================= */}

          <form
            onSubmit={handleSubmit}
            className="
              space-y-5
            "
          >


            {/* =================================================
                CUSTOMER LOGIN
            ================================================= */}

            {role === "customer" && (

              <div>

                <label
                  className="
                    form-label
                  "
                >
                  Customer Phone Number
                </label>


                <div
                  className="
                    tariff-input
                    flex
                    h-13
                    items-center
                  "
                >

                  <Phone
                    size={18}
                    className="
                      mr-3
                      text-slate-400
                    "
                  />


                  <input
                    value={phone}
                    onChange={(event) => {

                      setPhone(
                        event.target.value
                      );

                      setError("");

                    }}
                    type="text"
                    placeholder="Enter phone number"
                    autoComplete="tel"
                    className="
                      w-full
                      bg-transparent
                      text-sm
                      outline-none
                    "
                  />

                </div>


                <p
                  className="
                    mt-2
                    text-xs
                    text-slate-400
                  "
                >
                  Enter a phone number available
                  in the customer dataset.
                </p>

              </div>

            )}


            {/* =================================================
                ADMIN LOGIN
            ================================================= */}

            {role === "admin" && (

              <>


                {/* ADMIN USERNAME */}

                <div>

                  <label
                    className="
                      form-label
                    "
                  >
                    Admin Username
                  </label>


                  <div
                    className="
                      tariff-input
                      flex
                      h-13
                      items-center
                    "
                  >

                    <User
                      size={18}
                      className="
                        mr-3
                        text-slate-400
                      "
                    />


                    <input
                      value={adminUsername}
                      onChange={(event) => {

                        setAdminUsername(
                          event.target.value
                        );

                        setError("");

                      }}
                      type="text"
                      placeholder="Enter admin username"
                      autoComplete="username"
                      className="
                        w-full
                        bg-transparent
                        text-sm
                        outline-none
                      "
                    />

                  </div>


                  <p
                    className="
                      mt-2
                      text-[10px]
                      text-slate-400
                    "
                  >

                    Permanent admin username:

                    <strong
                      className="
                        ml-1
                        text-slate-500
                      "
                    >
                      {ADMIN_USERNAME}
                    </strong>

                  </p>

                </div>


                {/* ADMIN PASSWORD */}

                <div>

                  <label
                    className="
                      form-label
                    "
                  >
                    Admin Password
                  </label>


                  <div
                    className="
                      tariff-input
                      flex
                      h-13
                      items-center
                    "
                  >

                    <Lock
                      size={18}
                      className="
                        mr-3
                        text-slate-400
                      "
                    />


                    <input
                      value={password}
                      onChange={(event) => {

                        setPassword(
                          event.target.value
                        );

                        setError("");

                      }}
                      type={
                        showPassword
                          ? "text"
                          : "password"
                      }
                      placeholder="Enter password"
                      autoComplete="current-password"
                      className="
                        w-full
                        bg-transparent
                        text-sm
                        outline-none
                      "
                    />


                    <button
                      type="button"
                      onClick={() =>
                        setShowPassword(
                          !showPassword
                        )
                      }
                      className="
                        rounded-lg
                        p-1
                        text-slate-400
                        hover:text-purple-600
                      "
                    >

                      {showPassword ? (

                        <EyeOff
                          size={18}
                        />

                      ) : (

                        <Eye
                          size={18}
                        />

                      )}

                    </button>

                  </div>


                  <p
                    className="
                      mt-2
                      text-[10px]
                      text-slate-400
                    "
                  >
                    Use the permanent admin
                    password configured for
                    this application.
                  </p>

                </div>

              </>

            )}


            {/* =================================================
                ERROR
            ================================================= */}

            {error && (

              <div
                className="
                  notification
                  notification-error
                "
              >
                ⚠️ {error}
              </div>

            )}


            {/* =================================================
                SUBMIT BUTTON
            ================================================= */}

            <button
              type="submit"
              disabled={loading}
              className="
                tariff-button
                flex
                w-full
                items-center
                justify-center
                gap-3
              "
            >

              <span>

                {loading

                  ? role === "customer"
                    ? "Finding Customer..."
                    : "Signing In..."

                  : role === "customer"
                    ? "Analyze My Usage"
                    : "Admin Sign In"

                }

              </span>


              {!loading && (

                <ArrowRight
                  size={18}
                />

              )}

            </button>

          </form>


          {/* =================================================
              SECURITY INFORMATION
          ================================================= */}

          <div
            className="
              mt-6
              rounded-2xl
              bg-slate-50
              p-4
            "
          >

            <div
              className="
                flex
                gap-3
              "
            >

              <ShieldCheck
                size={19}
                className="
                  shrink-0
                  text-emerald-500
                "
              />


              <div>

                <p
                  className="
                    text-xs
                    font-bold
                  "
                >
                  Secure Dataset Access
                </p>


                <p
                  className="
                    mt-1
                    text-[10px]
                    leading-5
                    text-slate-400
                  "
                >
                  Customer information is
                  retrieved directly from
                  your backend dataset.
                </p>

              </div>

            </div>

          </div>


        </div>

      </section>


    </div>

  );

}


// =========================================================
// FEATURE COMPONENT
// =========================================================

function Feature({
  icon,
  title,
  text,
}) {

  return (

    <div
      className="
        flex
        items-center
        gap-4
      "
    >

      <div
        className="
          flex
          h-11
          w-11
          shrink-0
          items-center
          justify-center
          rounded-xl
          bg-white/10
        "
      >

        {icon}

      </div>


      <div>

        <h3
          className="
            text-sm
            font-semibold
          "
        >
          {title}
        </h3>


        <p
          className="
            mt-1
            text-xs
            text-purple-200/60
          "
        >
          {text}
        </p>

      </div>

    </div>

  );

}


export default Login;