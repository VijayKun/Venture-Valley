"use client";
import dynamic from "next/dynamic";
const Game = dynamic(() => import("./Game"), {
  ssr: false,
  loading: () => <center>Growing Venture Valley…</center>,
});
export default Game;
