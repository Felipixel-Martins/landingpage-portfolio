uniform sampler2D uTexture;
uniform sampler2D uScreenTexture;
uniform float uScrollDepth;
uniform float uMessageIntensity;
uniform float uTime;
uniform vec2 uCursorPos;
uniform float uClickRipple;
uniform float uTypingPulse;

varying vec2 vUv;
varying float vScrollIntensity;
varying float vMessageIntensity;

float sdSegment(vec2 p, vec2 a, vec2 b) {
    vec2 pa = p - a, ba = b - a;
    float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
    return length(pa - ba * h);
}

void main() {
    // Normalize local UV per monitor (desktop-plane-0: left u 0..0.5, desktop-plane-1: right u 0.5..1.0)
    float isMain = step(0.5, vScrollIntensity);
    vec2 localUv = mix(
        vec2((vUv.x - 0.5) / 0.5, (vUv.y - 0.0027) / 0.3513),
        vec2((vUv.x - 0.0009) / 0.4971, (vUv.y - 0.0009) / 0.3282),
        isMain
    );
    localUv = clamp(localUv, 0.0, 1.0);

    // Sample live procedural code/IDE canvas texture (left half = main monitor, right half = left monitor)
    vec2 screenCanvasUv = mix(
        vec2(0.5 + localUv.x * 0.5, localUv.y),
        vec2(localUv.x * 0.5, localUv.y),
        isMain
    );
    vec3 screenCol = texture2D(uScreenTexture, screenCanvasUv).rgb;

    // Blend notification message bubble cleanly on left monitor when triggered
    vec2 messageUv = vec2(vUv.x, vUv.y + 0.5);
    vec4 messageColor = texture2D(uTexture, messageUv);
    screenCol = mix(screenCol, messageColor.rgb, vMessageIntensity * messageColor.a * uMessageIntensity);

    // Subtle LCD refresh / brightness life
    float scanline = 0.97 + 0.03 * sin(localUv.y * 220.0 - uTime * 3.0);
    screenCol *= scanline;

    if (isMain > 0.5) {
        // Subtle glow around active typing area
        screenCol += vec3(0.01, 0.03, 0.05) * uTypingPulse;

        // Live gliding mouse cursor + click ripple over code editor
        vec2 aspectUv = vec2(localUv.x * 1.77, localUv.y);
        vec2 aspectCursor = vec2(uCursorPos.x * 1.77, uCursorPos.y);
        float d1 = sdSegment(aspectUv, aspectCursor, aspectCursor + vec2(0.0, 0.048));
        float d2 = sdSegment(aspectUv, aspectCursor, aspectCursor + vec2(0.034, 0.034));
        float d3 = sdSegment(aspectUv, aspectCursor + vec2(0.0, 0.048), aspectCursor + vec2(0.034, 0.034));
        float edgeDist = min(min(d1, d2), d3);
        float cursorMask = smoothstep(0.009, 0.003, edgeDist);
        float cursorOutline = smoothstep(0.014, 0.008, edgeDist);
        screenCol = mix(screenCol, vec3(0.05, 0.08, 0.14), cursorOutline * 0.8);
        screenCol = mix(screenCol, vec3(0.96, 0.99, 1.0), cursorMask);

        if (uClickRipple > 0.01) {
            float dist = distance(aspectUv, aspectCursor);
            float radius = (1.0 - uClickRipple) * 0.12;
            float ring = smoothstep(0.012, 0.0, abs(dist - radius)) * uClickRipple;
            screenCol += vec3(0.25, 0.85, 1.0) * ring * 0.9;
        }
    }

    gl_FragColor = vec4(clamp(screenCol, 0.0, 1.0), 1.0);
}