import { useState, useEffect } from "react";
import ballista from "../assets/img/ballista.png";

function Ballista({ fireTrigger, boundingClientRect, top, left }) {
  useEffect(() => {}, [fireTrigger, boundingClientRect]);

  return (
    <img
      id="ballista-top-left"
      src={ballista}
      style={{
        maxWidth: "50px",
        position: "absolute",
        top: `${boundingClientRect.top + top}px`,
        left: `${boundingClientRect.left + left}px`,
        transform: `rotate(135deg)`,
      }}
    />
  );
}

export default Ballista;
