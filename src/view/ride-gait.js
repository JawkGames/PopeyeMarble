// The sailor stays above the sphere. Advance the gait from simulated travel,
// not key presses or wall-clock time, so inertia, braking and pause all agree.
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const TAU = Math.PI * 2;
export function advanceRide(gait, distance, dt, active) {
  const speed = active && dt > 0 ? Math.min(8, Math.max(0, distance) / dt) : 0;
  const target = clamp((speed - 0.12) / 1.5, 0, 1);
  gait.weight += (target - gait.weight) * (1 - Math.exp(-14 * dt));
  if (target === 0 && gait.weight < 0.005) gait.weight = 0;
  if (active && speed > 0.12) gait.phase = (gait.phase + distance * TAU / 1.75) % TAU;
  return gait;
}

// Alternating stance/swing. Ankle targets follow the sphere's curved surface;
// the return step lifts the sole clear of the shell rather than sliding through.
export function rideFoot(phase, weight, radius, scale, bodyLift, side) {
  const cycle = ((phase / TAU + (side === "R" ? 0.5 : 0)) % 1 + 1) % 1;
  const stance = cycle < 0.60;
  const u = stance ? cycle / 0.60 : (cycle - 0.60) / 0.40;
  const stride = 0.18 * weight;
  const z = 0.035 + stride * (stance ? 1 - 2 * u : -Math.cos(Math.PI * u));
  const raise = stance ? 0 : 0.125 * weight * Math.sin(Math.PI * u);
  const contactY = Math.sqrt(Math.max(0, radius * radius - (0.135 * scale) ** 2 - (z * scale) ** 2));
  const tangent = Math.atan2(z * scale, contactY);
  const soleY = (contactY - radius + 0.03) / scale - bodyLift + 0.009 + raise;
  const ankleY = soleY + 0.115 * Math.cos(tangent) + 0.055 * Math.sin(tangent);
  const ankleZ = z + 0.115 * Math.sin(tangent) - 0.055 * Math.cos(tangent);
  // Two-link sagittal IK using the actual shared rig's bind-pose dimensions.
  const l1 = Math.hypot(0.24, 0.012), l2 = Math.hypot(0.245, -0.022);
  const down = 0.60 - ankleY;
  const reach = clamp(Math.hypot(down, ankleZ), 0.06, l1 + l2 - 0.001);
  const knee = Math.acos(clamp((reach * reach - l1 * l1 - l2 * l2) / (2 * l1 * l2), -1, 1));
  const upper = Math.atan2(ankleZ, down) + Math.atan2(l2 * Math.sin(knee), l1 + l2 * Math.cos(knee));
  const hipRotation = Math.atan2(0.012, 0.24) - upper;
  const kneeRotation = knee + Math.atan2(-0.022, 0.245) - Math.atan2(0.012, 0.24);
  return { hip: hipRotation, knee: kneeRotation, foot: tangent - hipRotation - kneeRotation, stance, z, raise };
}
