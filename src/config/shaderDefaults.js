export const DEFAULT_SHADER_PARAMS = {
  tintStrength: 0.0,
  edgeStrength: 0.96,
  shadowDepth: 0.81,
  highlightLift: 1.17,
  contrast: 4.0,
  hatchDensity: 1.15,
  hatchThickness: 0.57,
  outlineWidth: 0.34,
  eyeScale: 1.17,
  eyeY: 0.47,
  handsScale: 0.99,
  handsY: -0.82,
  handsPitch: -25,
  ringSpin: 0.8,
  lightAngle: 22,
  aboutLightFill: 0.73,
  aboutLightAngle: 0,
  aboutLightElevation: 57,
  aboutShadowDepth: 0.73,
  aboutHighlightLift: 1.17,
  aboutDepthAO: 0.7,
  aboutHandsScale: 1.2,
  aboutLeftX: -0.25,
  aboutLeftY: 0.03,
  aboutLeftRotX: 8,
  aboutLeftRotY: -19,
  aboutLeftRotZ: -14,
  aboutRightX: 0.25,
  aboutRightY: -0.23,
  aboutRightRotX: 6,
  aboutRightRotY: 2,
  aboutRightRotZ: -3,
  aboutTintStrength: 0.0,
  aboutEdgeStrength: 1.01,
  aboutContrast: 4.0,
  aboutHatchDensity: 1.55,
  aboutHatchThickness: 0.67,
  aboutOutlineWidth: 0.38,
};

export const ABOUT_SHADER_PARAM_KEYS = [
  'aboutLightFill',
  'aboutLightAngle',
  'aboutLightElevation',
  'aboutShadowDepth',
  'aboutHighlightLift',
  'aboutDepthAO',
  'aboutHandsScale',
  'aboutLeftX',
  'aboutLeftY',
  'aboutLeftRotX',
  'aboutLeftRotY',
  'aboutLeftRotZ',
  'aboutRightX',
  'aboutRightY',
  'aboutRightRotX',
  'aboutRightRotY',
  'aboutRightRotZ',
  'aboutTintStrength',
  'aboutEdgeStrength',
  'aboutContrast',
  'aboutHatchDensity',
  'aboutHatchThickness',
  'aboutOutlineWidth',
];

export const RENDER_STYLES = [
  { id: 'crosshatch', label: 'Crosshatch Etch' },
  { id: 'charcoal', label: 'Charcoal Wash' },
  { id: 'pbr', label: 'Original PBR' },
];

const fmtFixed2 = (v) => v.toFixed(2);
const fmtSignedFixed2 = (v) => `${v > 0.004 ? '+' : ''}${v.toFixed(2)}`;
const fmtDegrees = (v) => `${Math.round(v)}°`;
const fmtSignedDegrees = (v) => `${Math.round(v) > 0 ? '+' : ''}${Math.round(v)}°`;

export const INK_SHADER_SLIDERS = [
  { id: 'SliderTintStrength', label: 'Warm & Albedo Tint', key: 'tintStrength', min: 0.0, max: 1.0, step: 0.01, format: fmtFixed2 },
  { id: 'SliderEdgeStrength', label: 'Eye & Hand Texture', key: 'edgeStrength', min: 0.0, max: 1.5, step: 0.01, format: fmtFixed2 },
  { id: 'SliderShadowDepth', label: 'Shadow Depth', key: 'shadowDepth', min: 0.0, max: 1.0, step: 0.01, format: fmtFixed2 },
  { id: 'SliderHighlightLift', label: 'Highlight Lift', key: 'highlightLift', min: 0.5, max: 2.2, step: 0.01, format: fmtFixed2 },
  { id: 'SliderContrast', label: 'Shadow Contrast', key: 'contrast', min: 0.6, max: 4.0, step: 0.05, format: fmtFixed2 },
  { id: 'SliderHatchDensity', label: 'Hatch Density', key: 'hatchDensity', min: 0.4, max: 3.0, step: 0.05, format: fmtFixed2 },
  { id: 'SliderHatchThickness', label: 'Hatch Thickness', key: 'hatchThickness', min: 0.1, max: 0.85, step: 0.01, format: fmtFixed2 },
  { id: 'SliderOutlineWidth', label: 'Outline Weight', key: 'outlineWidth', min: 0.0, max: 1.5, step: 0.01, format: fmtFixed2 },
];

export const ABOUT_INK_SLIDERS = [
  { id: 'SliderAboutTintStrength', label: 'Warm & Albedo Tint', key: 'aboutTintStrength', min: 0.0, max: 1.0, step: 0.01, format: fmtFixed2 },
  { id: 'SliderAboutEdgeStrength', label: 'Eye & Hand Texture', key: 'aboutEdgeStrength', min: 0.0, max: 1.5, step: 0.01, format: fmtFixed2 },
  { id: 'SliderAboutContrast', label: 'Shadow Contrast', key: 'aboutContrast', min: 0.6, max: 4.0, step: 0.05, format: fmtFixed2 },
  { id: 'SliderAboutHatchDensity', label: 'Hatch Density', key: 'aboutHatchDensity', min: 0.4, max: 3.0, step: 0.05, format: fmtFixed2 },
  { id: 'SliderAboutHatchThickness', label: 'Hatch Thickness', key: 'aboutHatchThickness', min: 0.1, max: 0.85, step: 0.01, format: fmtFixed2 },
  { id: 'SliderAboutOutlineWidth', label: 'Outline Weight', key: 'aboutOutlineWidth', min: 0.0, max: 1.5, step: 0.01, format: fmtFixed2 },
];

export const ABOUT_LIGHTING_SLIDERS = [
  { id: 'SliderAboutLightFill', label: 'Sculpted Light Fill', key: 'aboutLightFill', min: 0.0, max: 1.0, step: 0.01, format: fmtFixed2 },
  { id: 'SliderAboutLightAngle', label: 'Key Light Angle', key: 'aboutLightAngle', min: -180, max: 180, step: 1, format: fmtSignedDegrees },
  { id: 'SliderAboutLightElevation', label: 'Key Light Tilt', key: 'aboutLightElevation', min: -35, max: 88, step: 1, format: fmtSignedDegrees },
  { id: 'SliderAboutShadowDepth', label: 'Shadow Depth', key: 'aboutShadowDepth', min: 0.0, max: 1.35, step: 0.01, format: fmtFixed2 },
  { id: 'SliderAboutHighlightLift', label: 'Highlight Lift', key: 'aboutHighlightLift', min: 0.6, max: 1.85, step: 0.01, format: fmtFixed2 },
  { id: 'SliderAboutDepthAO', label: 'Finger Depth AO', key: 'aboutDepthAO', min: 0.0, max: 1.0, step: 0.01, format: fmtFixed2 },
  { id: 'SliderAboutHandsScale', label: 'Hands Scale', key: 'aboutHandsScale', min: 0.5, max: 1.55, step: 0.01, format: fmtFixed2 },
];

export const ABOUT_LEFT_HAND_SLIDERS = [
  { id: 'SliderAboutLeftX', label: 'Left Pos X', key: 'aboutLeftX', min: -0.7, max: 0.7, step: 0.01, format: fmtSignedFixed2 },
  { id: 'SliderAboutLeftY', label: 'Left Pos Y', key: 'aboutLeftY', min: -0.55, max: 0.55, step: 0.01, format: fmtSignedFixed2 },
  { id: 'SliderAboutLeftRotZ', label: 'Left Tilt Angle (Z)', key: 'aboutLeftRotZ', min: -60, max: 60, step: 1, format: fmtSignedDegrees },
  { id: 'SliderAboutLeftRotY', label: 'Left Turn Yaw (Y)', key: 'aboutLeftRotY', min: -60, max: 60, step: 1, format: fmtSignedDegrees },
  { id: 'SliderAboutLeftRotX', label: 'Left Pitch (X)', key: 'aboutLeftRotX', min: -60, max: 60, step: 1, format: fmtSignedDegrees },
];

export const ABOUT_RIGHT_HAND_SLIDERS = [
  { id: 'SliderAboutRightX', label: 'Right Pos X', key: 'aboutRightX', min: -0.7, max: 0.7, step: 0.01, format: fmtSignedFixed2 },
  { id: 'SliderAboutRightY', label: 'Right Pos Y', key: 'aboutRightY', min: -0.55, max: 0.55, step: 0.01, format: fmtSignedFixed2 },
  { id: 'SliderAboutRightRotZ', label: 'Right Tilt Angle (Z)', key: 'aboutRightRotZ', min: -60, max: 60, step: 1, format: fmtSignedDegrees },
  { id: 'SliderAboutRightRotY', label: 'Right Turn Yaw (Y)', key: 'aboutRightRotY', min: -60, max: 60, step: 1, format: fmtSignedDegrees },
  { id: 'SliderAboutRightRotX', label: 'Right Pitch (X)', key: 'aboutRightRotX', min: -60, max: 60, step: 1, format: fmtSignedDegrees },
];

export const SPATIAL_ALIGNMENT_SLIDERS = [
  { id: 'SliderEyeScale', label: 'Eye Scale', key: 'eyeScale', min: 0.45, max: 1.75, step: 0.01, format: fmtFixed2 },
  { id: 'SliderEyeY', label: 'Eye Y-Offset', key: 'eyeY', min: -0.4, max: 1.45, step: 0.01, format: fmtFixed2 },
  { id: 'SliderHandsScale', label: 'Hands Scale', key: 'handsScale', min: 0.5, max: 1.65, step: 0.01, format: fmtFixed2 },
  { id: 'SliderHandsY', label: 'Hands Y-Offset', key: 'handsY', min: -1.65, max: 0.4, step: 0.01, format: fmtFixed2 },
  { id: 'SliderHandsPitch', label: 'Hands Tilt', key: 'handsPitch', min: -45, max: 45, step: 1, format: fmtDegrees },
  { id: 'SliderRingSpin', label: 'Ring Spin', key: 'ringSpin', min: 0.0, max: 2.0, step: 0.05, format: fmtFixed2 },
  { id: 'SliderLightAngle', label: 'Light Angle', key: 'lightAngle', min: -180, max: 180, step: 1, format: fmtDegrees },
];
