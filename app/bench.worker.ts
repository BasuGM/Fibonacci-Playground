import { run } from "./methods";
self.onmessage = ({ data }) => {
  const [m, n] = data;
  run(m, n, false);
  const start = performance.now();
  let count = 0;
  do {
    run(m, n, false);
    count++;
  } while (performance.now() - start < 80);
  self.postMessage((((performance.now() - start) * 1000) / count).toFixed(3));
};
