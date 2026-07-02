import React, { useEffect, useRef, useState } from "react";
import {
   Scale,
   Stethoscope,
   ClipboardCheck,
   HeartPulse,
   Dumbbell,
   Apple,
} from "lucide-react";

/* ---------- SERVICES DATA ---------- */
const SERVICES = [
   {
      id: "meal",
      title: "Meal Planning",
      icon: <ClipboardCheck className="w-10 h-10 text-green-600" />,
      heading: "Personalized Meal Planning",
      points: [
         "Customized diet plans based on lifestyle",
         "Balanced nutrition without extreme dieting",
         "Easy-to-follow meal schedules",
         "Culturally appropriate food choices",
      ],
   },
   {
      id: "weight",
      title: "Weight Management",
      icon: <Scale className="w-10 h-10 text-green-600" />,
      heading: "Healthy Weight Management",
      points: [
         "Sustainable weight loss & gain",
         "Body composition improvement",
         "Long-term habit building",
         "Regular progress tracking",
      ],
   },
   {
      id: "clinical",
      title: "Clinical Nutrition",
      icon: <Stethoscope className="w-10 h-10 text-green-600" />,
      heading: "Medical Nutrition Therapy",
      points: [
         "Diabetes & thyroid management",
         "PCOS & hormonal balance",
         "Gut & digestive health support",
         "Doctor-aligned nutrition care",
      ],
   },
   {
      id: "lifestyle",
      title: "Lifestyle Coaching",
      icon: <HeartPulse className="w-10 h-10 text-green-600" />,
      heading: "Lifestyle & Wellness Coaching",
      points: [
         "Energy & immunity improvement",
         "Better sleep & stress control",
         "Healthy routine planning",
         "Mindful eating practices",
      ],
   },
   {
      id: "sports",
      title: "Sports Nutrition",
      icon: <Dumbbell className="w-10 h-10 text-green-600" />,
      heading: "Sports & Fitness Nutrition",
      points: [
         "Performance enhancement",
         "Muscle recovery & strength",
         "Pre & post workout nutrition",
         "Endurance optimization",
      ],
   },
   {
      id: "habits",
      title: "Healthy Habits",
      icon: <Apple className="w-10 h-10 text-green-600" />,
      heading: "Healthy Eating Habits",
      points: [
         "Food awareness education",
         "Portion control guidance",
         "Label reading skills",
         "Long-term habit formation",
      ],
   },
];

export default function Services() {
   const [selected, setSelected] = useState("meal");
   const statsRef = useRef(null);
   const [startCount, setStartCount] = useState(false);

   const selectedService = SERVICES.find((s) => s.id === selected);

   /* ---------- STATS OBSERVER ---------- */
   useEffect(() => {
      const observer = new IntersectionObserver(
         ([entry]) => {
            if (entry.isIntersecting) {
               setStartCount(true);
               observer.disconnect();
            }
         },
         { threshold: 0.4 }
      );

      if (statsRef.current) observer.observe(statsRef.current);
      return () => observer.disconnect();
   }, []);

   /* ---------- COUNTER ---------- */
   const Counter = ({ end, label }) => {
      const [count, setCount] = useState(0);

      useEffect(() => {
         if (!startCount) return;

         let current = 0;
         const step = Math.ceil(end / 40);

         const interval = setInterval(() => {
            current += step;
            if (current >= end) {
               setCount(end);
               clearInterval(interval);
            } else {
               setCount(current);
            }
         }, 30);

         return () => clearInterval(interval);
      }, [end]);

      return (
         <div className="text-center">
            <h3 className="text-4xl font-bold text-green-600">{count}+</h3>
            <p className="text-gray-700 mt-2">{label}</p>
         </div>
      );
   };

   return (
      <section id="services" className="py-20 bg-green-50">
         <div className="max-w-5xl mx-auto px-6 ">

            {/* ---------- STATS ---------- */}
            <div
               ref={statsRef}
               className="bg-white rounded-2xl shadow-lg p-10 mb-20"
            >
               <div className="grid gap-10 sm:grid-cols-2 md:grid-cols-4">
                  <Counter end={500} label="Happy Clients" />
                  <Counter end={8} label="Years of Experience" />
                  <Counter end={15} label="Health Conditions Treated" />
                  <Counter end={1000} label="Diet Plans Created" />
               </div>
            </div>

            {/* ---------- HEADING ---------- */}
            <h2 className="text-4xl font-bold text-center mb-12">
               <span className="text-green-600">Our Services</span>
            </h2>

            {/* ---------- SERVICES LAYOUT ---------- */}
           <div className="flex flex-col lg:flex-row gap-10 lg:gap-14 mx-auto max-w-5xl">

               {/* LEFT: SERVICES GRID */}
               <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 flex-1 place-items-center">
                  {SERVICES.map((service) => (
                     <div
                        key={service.id}
                        onClick={() => setSelected(service.id)}
                        className={`cursor-pointer transition-all duration-300
    aspect-square w-full max-w-[150px] sm:max-w-[160px] md:max-w-[170px]
    flex flex-col items-center justify-center gap-2
    p-3 rounded-2xl shadow-md
    ${selected === service.id
                              ? "bg-green-100 shadow-xl scale-105"
                              : "bg-white hover:bg-green-50 hover:shadow-lg"
                           }`}
                     >
                        {service.icon}
                        <p className="text-sm sm:text-base font-medium text-center text-gray-800">
                           {service.title}
                        </p>

                     </div>
                  ))}
               </div>

               {/* RIGHT: DETAILS */}
               <div className="lg:min-w-[350px] sm:w-auto">
                  <h3 className="text-2xl font-bold mb-6 text-gray-800">
                     {selectedService.heading}
                  </h3>

                  <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4 mb-6">
                     {selectedService.points.map((point, i) => (
                        <li key={i} className="flex items-start gap-3 text-gray-700">
                           <span className="mt-1 w-2 h-2 bg-green-600 rounded-full"></span>
                           <p>{point}</p>
                        </li>
                     ))}
                  </ul>
<button
              onClick={() => {
                const message = `Hello Doctor,%0AI would like to consult with you regarding my nutrition and health. Please guide me for a personalized plan.%0AThank you!`;
               const WHATSAPP_NUMBER = import.meta.env.VITE_WHATSAPP_NUMBER;

                window.open(
                  `https://wa.me/${WHATSAPP_NUMBER}?text=${message}`,
                  "_blank"
                );
              }}
              className="bg-green-600 text-white px-6 py-3 rounded-full font-medium shadow hover:bg-green-700 transition w-full sm:w-auto"

            >
              Book Consultation
            </button>
                  
               </div>
            </div>
         </div>
      </section>
   );
}
