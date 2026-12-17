"use client";
import dynamic from "next/dynamic";
const Island = dynamic(() => import("./island/Island"), {
  ssr: false,
  loading: () => <center>Arriving on ROGOR Island…</center>,
});
export default Island;
