// 水の中をのぼる泡。親に relative と overflow-hidden を付けて使う
const bubbles = [
  { left: "8%", size: 8, delay: 0 },
  { left: "21%", size: 14, delay: -3.2 },
  { left: "37%", size: 6, delay: -5.1 },
  { left: "52%", size: 11, delay: -1.6 },
  { left: "68%", size: 7, delay: -4.3 },
  { left: "79%", size: 16, delay: -6.2 },
  { left: "93%", size: 9, delay: -2.4 },
];

const Bubbles: React.FC = () => (
  <div aria-hidden="true" className="pointer-events-none absolute inset-0">
    {bubbles.map(({ left, size, delay }) => (
      <span
        key={left}
        className="absolute bottom-0 animate-bubble rounded-full border border-white opacity-0"
        style={{ left, width: size, height: size, animationDelay: `${delay}s` }}
      />
    ))}
  </div>
);

export default Bubbles;
