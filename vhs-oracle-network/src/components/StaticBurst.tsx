import { useEffect, useState } from "react";

export const useStaticBurst = () => {
  const [active, setActive] = useState(false);
  const trigger = () => {
    setActive(true);
    setTimeout(() => setActive(false), 600);
  };
  return { active, trigger };
};

export const StaticBurst = ({ active }: { active: boolean }) => {
  if (!active) return null;
  return <div className="static-burst" aria-hidden />;
};

export const StaticBurstAuto = () => {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const id = setInterval(() => {
      setShow(true);
      setTimeout(() => setShow(false), 600);
    }, 22000);
    return () => clearInterval(id);
  }, []);
  return <StaticBurst active={show} />;
};
