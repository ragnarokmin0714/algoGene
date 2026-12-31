function missingNumber(samples) {
  const n = samples.length
  let rest = n * (n + 1) / 2
  for (const sample of samples) rest -= sample
  return rest
}
