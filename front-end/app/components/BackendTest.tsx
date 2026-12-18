// "use client";

// import { useEffect, useState } from "react";

// export default function BackendTest() {
//   const [message, setMessage] = useState("Connecting...");

//   useEffect(() => {
//     async function connectToBackend() {
//       const response = await fetch("http://localhost:3001");
//       const data = await response.text();

//       setMessage(data);
//     }

//     connectToBackend();
//   }, []);

//   return <p>Backend says: {message}</p>;
// }
