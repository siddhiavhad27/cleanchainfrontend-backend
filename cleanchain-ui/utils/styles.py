import streamlit as st


def apply_styles():
    st.markdown("""
    <style>
    @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700;800;900&family=Elsie+Swash+Caps:wght@400;900&family=Alata&display=swap');

    /* ── Aurora Background (Integrated with Landing Page) ── */
    html, body, [data-testid="stAppViewContainer"] {
        margin: 0;
        padding: 0;
        font-family: 'Poppins', sans-serif !important;
        background-color: #020617 !important; /* Deep Navy */
        background-image: 
            radial-gradient(circle at 20% 30%, rgba(124, 58, 237, 0.4) 0%, transparent 40%),
            radial-gradient(circle at 80% 20%, rgba(34, 211, 238, 0.4) 0%, transparent 40%),
            radial-gradient(circle at 50% 50%, rgba(99, 102, 241, 0.1) 0%, transparent 60%) !important;
        background-attachment: fixed !important;
        color: #e5e7eb !important; /* Premium White-Gray */
    }

    /* ── Massive High-Impact Typography ── */
    .massive-title {
        font-family: 'Elsie Swash Caps', serif !important;
        font-size: clamp(3rem, 10vw, 7rem) !important;
        font-weight: 900 !important;
        line-height: 1.1 !important;
        letter-spacing: -0.02em !important;
        text-transform: uppercase;
        background: linear-gradient(180deg, #ffffff 0%, #a0a0a0 100%);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        margin-bottom: 0.5rem !important;
        filter: drop-shadow(0 0 20px rgba(255, 255, 255, 0.1));
    }

    .massive-header {
        font-family: 'Elsie Swash Caps', serif !important;
        font-size: clamp(2rem, 6vw, 4.5rem) !important;
        font-weight: 900 !important;
        line-height: 1.1 !important;
        letter-spacing: -0.01em !important;
        text-transform: uppercase;
        background: linear-gradient(135deg, #ffffff 0%, #b8b8b8 100%);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        margin: 2rem 0 !important;
    }

    .bold-subtitle {
        font-size: 1.25rem !important;
        font-weight: 500 !important;
        color: rgba(255, 255, 255, 0.5) !important;
        letter-spacing: -0.01em !important;
        margin-bottom: 3rem !important;
        text-transform: uppercase;
        letter-spacing: 0.1em;
    }

    /* ── Sidebar (Hidden) ── */
    [data-testid="stSidebar"], [data-testid="stSidebarNav"], [data-testid="stSidebarCollapsedControl"] {
        display: none !important;
    }

    /* ── Floating Top Navbar ── */
    .top-navbar {
        position: fixed;
        top: 20px;
        left: 50%;
        transform: translateX(-50%);
        width: 95%;
        max-width: 1400px;
        background: rgba(10, 10, 10, 0.4);
        backdrop-filter: blur(30px);
        -webkit-backdrop-filter: blur(30px);
        border: 1px solid rgba(255, 255, 255, 0.1);
        border-radius: 100px;
        padding: 8px 40px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        z-index: 1000;
        box-shadow: 0 20px 40px rgba(0,0,0,0.6);
    }

    .nav-logo {
        font-weight: 900;
        color: white;
        font-size: 1.15rem;
        letter-spacing: -0.05em;
        text-transform: uppercase;
        background: linear-gradient(90deg, #ffffff 0%, #4169E1 100%);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        white-space: nowrap;
        margin-right: 40px;
    }

    /* ── Global Button Overhaul (Glassmorphic) ── */
    [data-testid="stButton"] button {
        background: rgba(255, 255, 255, 0.05) !important;
        color: white !important;
        border: 1px solid rgba(255, 255, 255, 0.1) !important;
        border-radius: 14px !important;
        padding: 0.6rem 1rem !important;
        font-weight: 700 !important;
        text-transform: uppercase !important;
        letter-spacing: 0.05em !important;
        font-size: 0.75rem !important;
        transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275) !important;
        backdrop-filter: blur(12px) !important;
        height: auto !important;
    }

    [data-testid="stButton"] button:hover {
        background: rgba(65, 105, 225, 0.15) !important;
        border-color: #4169E1 !important;
        color: #4169E1 !important;
        transform: translateY(-3px) !important;
        box-shadow: 0 10px 30px rgba(65, 105, 225, 0.2) !important;
        filter: brightness(1.2);
    }

    /* High-impact "Primary" action buttons (Submit, Run, Fund, Login) */
    [data-testid="stButton"] button[kind="primary"], .login-button {
        background: linear-gradient(135deg, #6366f1, #7c3aed) !important;
        color: white !important;
        border: none !important;
        box-shadow: 0 5px 15px rgba(124, 58, 237, 0.4) !important;
        transition: 0.3s !important;
    }

    [data-testid="stButton"] button[kind="primary"]:hover, .login-button:hover {
        box-shadow: 0 0 20px #7c3aed !important;
        transform: translateY(-2px) !important;
    }

    /* Specialized Navbar Button Style (Inside columns) */
    [data-testid="column"] [data-testid="stButton"] button {
        background: transparent !important;
        border: none !important;
        border-radius: 50px !important;
        padding: 10px 12px !important;
        margin: 0 !important;
        color: rgba(255,255,255,0.6) !important;
        font-size: 0.7rem !important;
        letter-spacing: 0.05em !important;
    }

    [data-testid="column"] [data-testid="stButton"] button:hover {
        color: #ffffff !important;
        background: rgba(255, 255, 255, 0.05) !important;
        transform: translateY(-1px) !important;
        box-shadow: none !important;
    }

    /* ── Specialized AI Nav Button ── */
    .ai-nav-label {
        font-family: 'Elsie Swash Caps', serif !important;
        font-size: 0.85rem !important;
        font-weight: 900 !important;
        color: #8A2BE2 !important;
        text-transform: uppercase;
        letter-spacing: 0.1em;
        text-shadow: 0 0 10px rgba(138, 43, 226, 0.3);
    }

    /* Target the button inside the AI nav container */
    .ai-nav-container [data-testid="stButton"] button {
        border: 1px solid rgba(138, 43, 226, 0.3) !important;
        background: rgba(138, 43, 226, 0.05) !important;
        font-family: 'Elsie Swash Caps', serif !important;
        color: #8A2BE2 !important;
        font-size: 0.85rem !important;
        font-weight: 900 !important;
        text-shadow: 0 0 10px rgba(138, 43, 226, 0.3) !important;
    }

    .ai-nav-container [data-testid="stButton"] button:hover {
        background: rgba(138, 43, 226, 0.15) !important;
        border-color: #8A2BE2 !important;
        box-shadow: 0 0 20px rgba(138, 43, 226, 0.2) !important;
        color: #8A2BE2 !important;
    }

    /* ── Premium Glass Container & Login Card ── */
    .glass-card, .login-card {
        background: rgba(15, 23, 42, 0.7) !important;
        backdrop-filter: blur(25px) !important;
        -webkit-backdrop-filter: blur(25px) !important;
        border: 1px solid rgba(255, 255, 255, 0.08) !important;
        border-radius: 32px !important;
        padding: 2.5rem !important;
        margin: 1.5rem 0 !important;
        box-shadow: 
            0 25px 50px -12px rgba(0, 0, 0, 0.5),
            0 0 20px rgba(124, 58, 237, 0.1) !important;
        transition: all 0.4s ease;
    }

    .login-card {
        border-radius: 16px !important;
        padding: 40px !important;
        box-shadow: 
            0 10px 40px rgba(0, 0, 0, 0.5),
            0 0 20px rgba(124, 58, 237, 0.2) !important;
    }
    
    .glass-card:hover {
        background: rgba(15, 23, 42, 0.8) !important;
        border-color: rgba(99, 102, 241, 0.4) !important;
        transform: translateY(-5px);
    }

    /* ── Glowing Text Animation ── */
    .glowing-text {
        color: #4169E1;
        text-shadow: 0 0 10px rgba(65, 105, 225, 0.5), 0 0 20px rgba(65, 105, 225, 0.3);
        animation: pulse-glow 2s infinite alternate;
    }

    @keyframes pulse-glow {
        from { opacity: 0.8; text-shadow: 0 0 10px rgba(65, 105, 225, 0.4); }
        to { opacity: 1; text-shadow: 0 0 20px rgba(65, 105, 225, 0.8); }
    }

    /* ── Portal Tabs Styling ── */
    .stTabs {
        background: rgba(255, 255, 255, 0.04) !important;
        border-radius: 999px !important;
        padding: 4px !important;
        margin-bottom: 1.5rem !important;
    }

    .stTabs [aria-selected="true"] {
        background: linear-gradient(135deg, #6366f1, #7c3aed) !important;
        color: white !important;
        border-radius: 999px !important;
        box-shadow: 0 0 15px rgba(124, 58, 237, 0.4) !important;
    }
    
    .stTabs button {
        border-radius: 999px !important;
        color: #e5e7eb !important;
    }

    /* ── Main Container Padding Fix for Top Nav ── */
    .block-container {
        padding-top: 100px !important;
    }

    /* ── Metrics Overhaul ── */
    [data-testid="stMetric"] {
        background: transparent !important;
        border: none !important;
        padding: 0 !important;
    }

    .custom-metric-card {
        background: rgba(255, 255, 255, 0.03) !important;
        border: 1px solid rgba(255, 255, 255, 0.05) !important;
        border-radius: 20px !important;
        padding: 1.5rem !important;
        text-align: center !important;
        transition: all 0.3s ease !important;
        box-shadow: 0 4px 15px rgba(0,0,0,0.2) !important;
    }

    .custom-metric-card:hover {
        background: rgba(255, 255, 255, 0.06) !important;
        border-color: rgba(65, 105, 225, 0.3) !important;
        transform: translateY(-5px) !important;
        box-shadow: 0 10px 30px rgba(65, 105, 225, 0.1) !important;
    }

    .custom-metric-value {
        font-size: 2rem !important;
        font-weight: 900 !important;
        color: #ffffff !important;
        margin-bottom: 0.2rem !important;
        text-shadow: 0 0 10px rgba(255,255,255,0.2);
    }
    .custom-metric-label {
        font-size: 0.75rem;
        color: #4169E1;
        font-weight: 800;
        text-transform: uppercase;
        letter-spacing: 0.15em;
    }

    /* ── Streamlit UI Fixes ── */
    .block-container {
        max-width: 1200px !important;
        padding-top: 2rem !important;
    }

    [data-testid="stSidebarNav"] {
        padding-top: 2rem !important;
    }

    /* ── Sidebar Buttons ── */
    [data-testid="stSidebar"] button {
        border-radius: 12px !important;
        border: 1px solid rgba(255,255,255,0.1) !important;
        background: rgba(255,255,255,0.05) !important;
        color: white !important;
    }
    [data-testid="stSidebar"] button:hover {
        border-color: #2ECC71 !important;
        background: rgba(46,204,113,0.1) !important;
    }

    /* ── Hide default elements ── */
    #MainMenu {visibility: hidden;}
    footer {visibility: hidden;}
    header {visibility: hidden;}

    /* ── Smokey Background Canvas ── */
    #smokey-canvas {
        position: fixed;
        top: 0;
        left: 0;
        width: 100vw;
        height: 100vh;
        z-index: -1;
    }

    </style>
    
    <canvas id="smokey-canvas"></canvas>
    
    <script>
    const canvas = document.getElementById('smokey-canvas');
    if (canvas) {
        const gl = canvas.getContext('webgl');
        if (gl) {
            const vsSource = `
              attribute vec4 a_position;
              void main() {
                gl_Position = a_position;
              }
            `;
            const fsSource = `
            precision mediump float;
            uniform vec2 iResolution;
            uniform float iTime;
            uniform vec2 iMouse;
            uniform vec3 u_color;
            void mainImage(out vec4 fragColor, in vec2 fragCoord){
                vec2 centeredUV = (2.0 * fragCoord - iResolution.xy) / min(iResolution.x, iResolution.y);
                float time = iTime * 0.5;
                vec2 mouse = iMouse / iResolution;
                vec2 rippleCenter = 2.0 * mouse - 1.0;
                vec2 distortion = centeredUV;
                for (float i = 1.0; i < 8.0; i++) {
                    distortion.x += 0.5 / i * cos(i * 2.0 * distortion.y + time + rippleCenter.x * 3.1415);
                    distortion.y += 0.5 / i * cos(i * 2.0 * distortion.x + time + rippleCenter.y * 3.1415);
                }
                float wave = abs(sin(distortion.x + distortion.y + time));
                float glow = smoothstep(0.9, 0.2, wave);
                fragColor = vec4(u_color * glow, 1.0);
            }
            void main() {
                mainImage(gl_FragColor, gl_FragCoord.xy);
            }
            `;

            function compileShader(type, source) {
                const shader = gl.createShader(type);
                gl.shaderSource(shader, source);
                gl.compileShader(shader);
                return shader;
            }

            const vs = compileShader(gl.VERTEX_SHADER, vsSource);
            const fs = compileShader(gl.FRAGMENT_SHADER, fsSource);
            const program = gl.createProgram();
            gl.attachShader(program, vs);
            gl.attachShader(program, fs);
            gl.linkProgram(program);
            gl.useProgram(program);

            const buffer = gl.createBuffer();
            gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
            gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
            const pos = gl.getAttribLocation(program, "a_position");
            gl.enableVertexAttribArray(pos);
            gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);

            const iResLoc = gl.getUniformLocation(program, "iResolution");
            const iTimeLoc = gl.getUniformLocation(program, "iTime");
            const iMouseLoc = gl.getUniformLocation(program, "iMouse");
            const uColLoc = gl.getUniformLocation(program, "u_color");

            let start = Date.now();
            gl.uniform3f(uColLoc, 0.48, 0.22, 0.93); // Aurora Purple (approx #7c3aed)

            function render() {
                if (canvas.width !== canvas.clientWidth || canvas.height !== canvas.clientHeight) {
                    canvas.width = canvas.clientWidth;
                    canvas.height = canvas.clientHeight;
                    gl.viewport(0, 0, canvas.width, canvas.height);
                }
                gl.uniform2f(iResLoc, canvas.width, canvas.height);
                gl.uniform1f(iTimeLoc, (Date.now() - start) / 1000);
                gl.uniform2f(iMouseLoc, canvas.width / 2, canvas.height / 2);
                gl.drawArrays(gl.TRIANGLES, 0, 6);
                requestAnimationFrame(render);
            }
            render();
        }
    }
    </script>
    """, unsafe_allow_html=True)