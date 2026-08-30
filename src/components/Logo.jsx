import logoImg from "../assets/logo.jpeg";

export default function Logo({ size = 32, withWordmark = true, className = "" }) {
  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <img
        src={logoImg}
        alt="SmartMoney OS"
        width={size}
        height={size}
        className="rounded-md"
        style={{ width: size, height: size }}
      />
      {withWordmark && (
        <span className="font-display font-semibold text-[17px] tracking-tight text-paper">
          SmartMoney <span className="text-mint">OS</span>
        </span>
      )}
    </div>
  );
}
