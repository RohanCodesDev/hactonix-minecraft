import MinecraftIsland from "./MinecraftIsland";

export default function App() {
  return (
    <div style={{ width: "100vw", height: "100vh", overflow: "hidden" }}>
      <MinecraftIsland
        title="HACKTONIX 6.0"
        targetDate="2027-01-24T09:00:00"
        onRegister={(data) => console.log("Registered:", data)}
      />
    </div>
  );
}
