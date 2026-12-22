import nextVitals from "eslint-config-next/core-web-vitals";

// React Compiler 계열 스타일 규칙은 기존 코드에 71건이라 꺼 둔다. 규칙을 하나씩 켜며 고친다.
export default [
  ...nextVitals,
  {
    ignores: [".next/**", "node_modules/**", "native/**", "public/**"],
  },
  {
    rules: {
      "react-hooks/set-state-in-effect": "off",
      "react-hooks/refs": "off",
      "react-hooks/immutability": "off",
      "react-hooks/purity": "off",
      "react/display-name": "off",
      "react/no-unescaped-entities": "off",
    },
  },
];
