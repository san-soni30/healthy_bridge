import React from "react";
import About from "./About";
import Blog from "./Blog";
import Feedback from "./Feedback";
import Contact from "./Contact";
import Hero from "./Hero";
import Services from "./Services";
export default function Home() {
  return (
    <div>
      <Hero/>
      <About />
      <Services />
      <Blog />
      <Feedback />
      <Contact />
    </div>
  );
}
