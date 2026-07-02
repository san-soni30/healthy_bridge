import React, { useState } from "react";
import heroImg from "../assets/hero.png";

export default function Hero() {
  const [showBMI, setShowBMI] = useState(false);
  const [height, setHeight] = useState("");
  const [weight, setWeight] = useState("");
  const [gender, setGender] = useState("");
  const [error, setError] = useState("");
  const [bmiResult, setBmiResult] = useState(null); // Store BMI calculation

  const WHATSAPP_NUMBER = process.env.REACT_APP_WHATSAPP_NUMBER;


  const handleBMI = () => {
    // Validation
    if (!height || !weight || !gender) {
      setError("*Please fill all fields: Gender, Height, and Weight");
      return;
    }

    const h = parseFloat(height);
    const w = parseFloat(weight);

    if (isNaN(h) || isNaN(w) || h <= 0 || w <= 0) {
      setError("*Height and Weight must be positive numbers");
      return;
    }

    setError(""); // Clear error

    // Calculate BMI
    const bmi = (w / ((h / 100) ** 2)).toFixed(1);

    let category = "";
    if (bmi < 18.5) category = "Underweight";
    else if (bmi < 24.9) category = "Normal weight";
    else if (bmi < 29.9) category = "Overweight";
    else category = "Obese";

    // Save result
    setBmiResult({ h, w, bmi, category });
  };

  const handleConsult = () => {
    if (!bmiResult) return;

    const note =
      gender === "Male"
        ? "As a male, maintaining muscle mass is important."
        : "As a female, balanced nutrition is key for hormonal health.";

    const message = `Hello Doctor,
I checked my BMI on your website.

📊 BMI Details:
• Gender: ${gender}
• BMI Result: ${bmiResult.bmi}
• Category: ${bmiResult.category}
• Height: ${bmiResult.h} cm
• Weight: ${bmiResult.w} kg

📝 Note: ${note}

I would like to book a consultation.`;

    window.open(
      `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`,
      "_blank"
    );
  };

  const handleReset = () => {
    setHeight("");
    setWeight("");
    setGender("");
    setError("");
    setBmiResult(null);
  };

  return (
    <section className="relative bg-green-50 overflow-hidden pt-16 md:pt-20 lg:pt-24">

      <div className="max-w-7xl mx-auto px-6 pt-10 pb-14 grid grid-cols-1 md:grid-cols-2 items-center gap-10">

        {/* LEFT CONTENT */}
        <div className="text-center md:text-left z-10">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-800 leading-tight">
            Your health, <br /> Your way!
          </h2>

          <p className="mt-4 text-xl text-gray-600 max-w-xl">
            Let’s assess your health and create a personalized nutrition plan
            guided by expert care.
          </p>

          <div className="mt-8 flex flex-col gap-4 items-center lg:flex-row lg:justify-start">

            {/* Primary Button: Check BMI */}
            <button
              onClick={() => setShowBMI(true)}
              className="bg-green-600 text-white px-4 py-2 rounded-full shadow-lg hover:bg-green-700 hover:shadow-xl transition-transform transform hover:scale-105 duration-300 font-semibold"
            >
              Check Your BMI & Get Expert Guidance
            </button>

            {/* Secondary Button: Direct Consult */}
            <button
              onClick={() => {
                const message = `Hello Doctor,%0AI would like to consult with you regarding my nutrition and health. Please guide me for a personalized plan.%0AThank you!`;
                window.open(
                  `https://wa.me/${WHATSAPP_NUMBER}?text=${message}`,
                  "_blank"
                );
              }}
              className="bg-green-50 text-green-600 border-2 border-green-600 px-4 py-2 rounded-full  hover:bg-green-50 hover:shadow-md transition-transform transform hover:scale-105 duration-300 font-semibold"
            >
              Directly Consult Doctor
            </button>
          </div>

        </div>

        {/* RIGHT IMAGE */}
        <div className="relative flex justify-center md:justify-end">

          <img
            src={heroImg}
            alt="Nutrition Experts"
            className="relative w-72 sm:w-80 md:w-[380px] lg:w-[440px] drop-shadow-xl animate-float"

          />
        </div>
      </div>

      {/* BMI MODAL */}
      {showBMI && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="bg-green-100 w-[90%] max-w-md p-6 rounded-2xl shadow-2xl relative animate-scale-in">

            {/* Close Button */}
            <button
              onClick={() => {
                setShowBMI(false);
                handleReset();
              }}
              className="absolute top-3 right-3 text-gray-400 hover:text-gray-700 text-xl"
            >
              ✕
            </button>

            <h1 className="text-2xl font-bold text-green-700 mb-4 text-center">
              Quick BMI Check
            </h1>

            {/* Error Message */}
            {error && (
              <div className="mb-4 text-red-600 font-medium text-center">
                {error}
              </div>
            )}

            {/* Gender Selection */}
            <div className="mb-4">
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                disabled={bmiResult !== null} // ✅ freeze after calculation
                className="w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 disabled:bg-gray-200 disabled:text-gray-500"
              >
                <option value="">Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            {/* Height & Weight Inputs */}
            <div className="flex gap-4 mb-4">
              <input
                type="number"
                placeholder="Height (cm)"
                value={height}
                onChange={(e) => setHeight(e.target.value)}
                disabled={bmiResult !== null} // ✅ freeze after calculation
                className="w-1/2 border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 disabled:bg-gray-200 disabled:text-gray-500"
              />
              <input
                type="number"
                placeholder="Weight (kg)"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                disabled={bmiResult !== null} // ✅ freeze after calculation
                className="w-1/2 border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 disabled:bg-gray-200 disabled:text-gray-500"
              />
            </div>

            {/* Check BMI Button */}
            {!bmiResult && (
              <div className="flex justify-center mb-4">
                <button
                  onClick={handleBMI}
                  className="inline-flex bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-all duration-300"
                >
                  Check BMI
                </button>
              </div>
            )}

            {/* Show BMI Result After Calculation */}
            {bmiResult && (
              <div className="bg-white p-4 rounded-lg shadow-inner mb-4">
                <h4 className="font-bold text-gray-700 mb-2 text-center">BMI Details</h4>
                <ul className="text-gray-600 list-disc list-inside">
                  <li>Gender: {gender}</li>
                  <li>BMI Result: {bmiResult.bmi}</li>
                  <li>Category: {bmiResult.category}</li>
                  <li>Height: {bmiResult.h} cm</li>
                  <li>Weight: {bmiResult.w} kg</li>
                </ul>

                {/* Action Buttons */}
                <div className="flex justify-center gap-4 mt-4">
                  <button
                    onClick={handleReset}
                    className="bg-white text-green-600 px-4 py-2 rounded-lg border border-green-600 hover:bg-green-600 hover:text-white transition-all duration-300"
                  >
                    Reset
                  </button>
                  <button
                    onClick={handleConsult}
                    className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-all duration-300"
                  >
                    Consult Doctor
                  </button>
                </div>
              </div>
            )}

            <p className="text-xs text-gray-500 mt-3 text-center">
              *Your information is private and secure
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
