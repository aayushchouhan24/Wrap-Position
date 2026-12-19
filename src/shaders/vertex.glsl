uniform vec3 uPosition;
uniform vec4 uQuaternion;
uniform vec3 uScale;

uniform vec2 uElemPosFrom;
uniform vec2 uElemSizeFrom;

uniform vec2 uElemPos;
uniform vec2 uElemSize;
uniform vec2 uElemAnchor;
uniform vec4 uElemPadding;
uniform float uProgress;

uniform float uOffsetStrength;
uniform float uTwistStrength;

varying vec2 vUv;
varying vec2 vElemSize;
varying float vProgress;

vec3 qrotate(vec4 q, vec3 v) {
    vec3 qv = cross(q.xyz, v);
    return v + 2.0 * cross(q.xyz, qv + q.w * v);
}

vec3 getBasePosition(vec3 pos, vec2 size) {
    vec3 basePos = vec3(pos.xy * size - uElemAnchor, pos.z);
    basePos.xy += mix(-uElemPadding.xz, uElemPadding.yw, pos.xy);
    return basePos;
}

vec3 getScreenPosition(vec3 basePos, vec2 domXY) {
    vec3 screenPos = qrotate(uQuaternion, basePos * uScale) + vec3(uElemAnchor.xy, 0.0);
    return (screenPos + vec3(domXY, 0.0) + uPosition) * vec3(1.0, -1.0, 1.0);
}

void main() {
    float weight = 1.0 - (pow(position.x, 1.5) + pow(1.0 - position.y, 1.5)) * 0.5;
    vProgress = smoothstep(weight * 0.3, 0.7 + weight * 0.3, uProgress);

    vec2 currentPos = mix(uElemPosFrom, uElemPos, vProgress);
    vec2 currentSize = mix(uElemSizeFrom, uElemSize, vProgress);

    currentPos.x += uOffsetStrength * mix(currentSize.x, .0, .5 + 0.5 * cos(vProgress * 6.2831853));

    vec3 basePosition = getBasePosition(position, currentSize);

    float rotation = uTwistStrength * (smoothstep(0.0, 1.0, vProgress) - vProgress);
    vec3 rotatedBasePosition = qrotate(vec4(0.0, 0.0, sin(rotation), cos(rotation)), basePosition);

    gl_Position = projectionMatrix * modelViewMatrix * vec4(getScreenPosition(rotatedBasePosition, currentPos), 1.0);

    vUv = vec2(uv.x, 1.0 - uv.y);
    vElemSize = currentSize;
}
