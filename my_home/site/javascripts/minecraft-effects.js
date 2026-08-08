/**
 * ============================================================
 *  Minecraft 主题特效脚本
 *  功能：
 *    1. 苦力怕爆炸转场 —— 只在首页/文章/关于/这是？大类之间
 *       切换时播放。同大类内（如文章1↔文章2）直接快速跳转。
 *       ★ 苦力怕在当前页膨胀到最大 → 切页 → 爆炸粒子在新页炸开
 *    2. 光标雪花拖尾 —— 鼠标移动时，从光标位置飘落雪花。
 *
 *  想调整参数？改下面 "配置区" 里的数字就行，不用懂编程！
 * ============================================================
 */

(function () {
  'use strict';

  // ==================== 配置区（改数字玩！）====================
  var CONFIG = {
    creeperGrowTime: 800,       // 苦力怕膨胀多久（毫秒），胀满后立刻切页
    creeperExplodeTime: 2000,   // 新页面上爆炸粒子飞多久（毫秒）
    creeperMaxSize: 1000,       // 苦力怕最大能长到多大（像素）
    particleCount: 800,         // 爆炸产生多少粒子
    snowflakeInterval: 80,      // 每隔多少毫秒掉一朵雪花
    maxSnowflakes: 30,          // 屏幕上最多同时有几朵雪花
    snowflakeEmoji: '❄️', // 雪花符号，可换成 ⭐ ✨ 💎 等
  };
  // =================== 配置区结束 ====================

  // ---- 苦力怕像素画数据（8x8 网格） ----
  // 1=主绿脸, 2=暗绿侧影, 3=深绿头顶, 4=黑色眼嘴
  var CREEPER = [
    [2,2,2,2,2,2,2,2],  // 头顶：深绿
    [2,1,1,1,1,1,1,2],  // 侧影过渡
    [2,4,4,1,1,4,4,2],  // 眼睛：2x2 黑色方块
    [2,4,4,1,1,4,4,2],  // 眼睛（下）
    [2,1,1,3,3,1,1,2],  // 鼻梁
    [2,1,3,4,4,3,1,2],  // 嘴角
    [2,1,4,4,4,4,1,2],  // 嘴巴
    [2,2,4,2,2,4,2,2]   // 下巴
  ];

  // 颜色映射
  var CREEPER_COLORS = {
    1: '#6CBC44',  // 主脸绿色
    2: '#4C8C2C',  // 侧影暗绿
    3: '#3C6B1D',  // 头顶深绿
    4: '#1D1D1D'   // 眼嘴黑色
  };

  // 存储键名：告诉新页面"该炸了"
  var STORAGE_KEY = '_creeper_explode';

  // ---- 状态变量 ----
  var isTransitioning = false;
  var isExploding = false;
  var overlay = null;
  var canvas = null;
  var ctx = null;
  var particles = [];
  var animId = null;

  // ============ 工具函数：解析 URL 所属大类 ============

  function getSection(path) {
    var parts = path.replace(/^\/+|\/+$/g, '').split('/');
    return parts[0] || '';
  }

  function resolvePath(href) {
    var a = document.createElement('a');
    a.href = href;
    return a.pathname;
  }

  function isSameSection(targetHref) {
    var currentSection = getSection(window.location.pathname);
    var targetPath = resolvePath(targetHref);
    var targetSection = getSection(targetPath);
    if (currentSection === targetSection && currentSection !== '') {
      return true;
    }
    return false;
  }

  // ============ 覆盖层 ============

  function createOverlay() {
    overlay = document.createElement('div');
    overlay.id = 'creeper-overlay';
    overlay.style.cssText =
      'position:fixed;top:0;left:0;width:100vw;height:100vh;' +
      'z-index:99999;background:transparent;pointer-events:none;';

    canvas = document.createElement('canvas');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    canvas.style.cssText = 'position:absolute;top:0;left:0;width:100%;height:100%;';
    overlay.appendChild(canvas);

    document.body.appendChild(overlay);
    ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
  }

  function removeOverlay() {
    if (overlay && overlay.parentNode) {
      overlay.parentNode.removeChild(overlay);
    }
    overlay = null;
    canvas = null;
    ctx = null;
  }

  // ============ 绘制 ============

  function drawCreeper(cx, cy, size) {
    var rows = CREEPER.length;
    var cols = CREEPER[0].length;
    var cell = size / cols;
    var startX = cx - size / 2;
    var startY = cy - size / 2;

    for (var r = 0; r < rows; r++) {
      for (var c = 0; c < cols; c++) {
        var val = CREEPER[r][c];
        if (val === 0) continue;
        ctx.fillStyle = CREEPER_COLORS[val] || '#6CBC44';
        ctx.fillRect(
          Math.floor(startX + c * cell),
          Math.floor(startY + r * cell),
          Math.ceil(cell) + 1,
          Math.ceil(cell) + 1
        );
      }
    }
  }

  function spawnParticles(cx, cy) {
    particles = [];
    var colors = ['#6CBC44', '#4C8C2C', '#3C6B1D', '#2D5010',
                   '#1D1D1D', '#8CD464', '#5DA031', '#3D3D3D'];
    for (var i = 0; i < CONFIG.particleCount; i++) {
      var angle = Math.random() * Math.PI * 2;
      var speed = 2 + Math.random() * 12;
      particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 4,
        size: 2 + Math.random() * 8,
        color: colors[Math.floor(Math.random() * colors.length)],
        life: 1,
        decay: 0.005 + Math.random() * 0.02,
        gravity: 0.06 + Math.random() * 0.25,
        rot: Math.random() * 360,
        rotSpeed: (Math.random() - 0.5) * 12
      });
    }
  }

  // ============ 阶段一：苦力怕膨胀 → 切页 ============

  /**
   * 在当前页面上：苦力怕从 0 膨胀到最大，然后立刻跳转到新页面。
   * 爆炸粒子不在这里播，留给新页面。
   */
  function animateCreeperAndNavigate(targetUrl) {
    var startTime = performance.now();
    var cx = canvas.width / 2;
    var cy = canvas.height / 2;
    var size = 0;

    function frame(now) {
      var elapsed = now - startTime;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      var progress = Math.min(elapsed / CONFIG.creeperGrowTime, 1);
      // 缓入缓出
      var t = progress < 0.5
        ? 2 * progress * progress
        : 1 - Math.pow(-2 * progress + 2, 2) / 2;
      // 轻微抖动
      var wobble = Math.sin(progress * Math.PI * 5) * (1 - progress) * 4;
      size = 10 + t * (CONFIG.creeperMaxSize - 10) + wobble;

      drawCreeper(cx, cy, size);

      if (progress >= 1) {
        // ★ 胀到最大 → 标记爆炸 + 立刻跳转
        removeOverlay();
        isTransitioning = false;
        try { sessionStorage.setItem(STORAGE_KEY, '1'); } catch (e) {}
        window.location.href = targetUrl;
        return;
      }

      animId = requestAnimationFrame(frame);
    }

    animId = requestAnimationFrame(frame);
  }

  function startCreeperTransition(url) {
    if (isTransitioning) return;
    isTransitioning = true;

    createOverlay();
    setTimeout(function () {
      animateCreeperAndNavigate(url);
    }, 40);
  }

  // ============ 阶段二：新页面爆炸粒子 ============

  /**
   * 在新页面上：从屏幕中央炸出粒子，无渐暗、无闪白。
   */
  function playExplosionOnLoad() {
    if (isExploding) return;
    isExploding = true;

    createOverlay();
    var cx = canvas.width / 2;
    var cy = canvas.height / 2;
    spawnParticles(cx, cy);

    var startTime = performance.now();

    function frame(now) {
      var elapsed = now - startTime;
      var progress = Math.min(elapsed / CONFIG.creeperExplodeTime, 1);

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // 只绘制粒子，不加任何遮罩/渐暗
      for (var i = 0; i < particles.length; i++) {
        var p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += p.gravity;
        p.life -= p.decay;
        p.rot += p.rotSpeed;

        if (p.life > 0) {
          ctx.save();
          ctx.globalAlpha = Math.max(0, p.life);
          ctx.fillStyle = p.color;
          ctx.translate(p.x, p.y);
          if (p.size > 3) {
            ctx.rotate((p.rot * Math.PI) / 180);
          }
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
          ctx.restore();
        }
      }

      if (progress >= 1) {
        removeOverlay();
        isExploding = false;
        return;
      }

      animId = requestAnimationFrame(frame);
    }

    animId = requestAnimationFrame(frame);
  }

  // ============ 新页加载时检测爆炸标记 ============

  window.addEventListener('pageshow', function () {
    // 清理可能残留的状态
    if (!isExploding) {
      removeOverlay();
      isTransitioning = false;
    }
    if (animId && !isExploding) {
      cancelAnimationFrame(animId);
      animId = null;
    }

    // 检测标记：上一页让我们炸
    var shouldExplode = false;
    try { shouldExplode = sessionStorage.getItem(STORAGE_KEY); } catch (e) {}
    if (shouldExplode) {
      try { sessionStorage.removeItem(STORAGE_KEY); } catch (e) {}
      // 稍等一下让页面先渲染出来
      setTimeout(function () {
        playExplosionOnLoad();
      }, 60);
    }
  });

  // ============ 点击拦截 ============

  function shouldIntercept(link) {
    var href = link.getAttribute('href');
    if (!href) return false;
    if (/^https?:\/\//i.test(href)) return false;
    if (/^#/.test(href)) return false;
    if (/^javascript:/i.test(href)) return false;
    if (link.hasAttribute('download')) return false;
    if (link.getAttribute('target') === '_blank') return false;
    if (/^mailto:/i.test(href)) return false;

    // 同一个大类下不播动画，直接快速切
    if (isSameSection(href)) return false;

    return true;
  }

  document.addEventListener('click', function (e) {
    if (isTransitioning || isExploding) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }

    var link = e.target.closest('a');
    if (!link) return;
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (!shouldIntercept(link)) return;

    e.preventDefault();
    e.stopPropagation();
    startCreeperTransition(link.getAttribute('href'));
  }, true);

  // ============ 光标雪花拖尾 ============

  var lastSnowflakeTime = 0;
  var activeSnowflakes = [];

  function spawnSnowflake(x, y) {
    var el = document.createElement('span');
    el.className = 'cursor-snowflake';
    el.textContent = CONFIG.snowflakeEmoji;
    var drift = (Math.random() - 0.5) * 60;
    var duration = 0.7 + Math.random() * 1.1;
    var size = 10 + Math.random() * 8;

    el.style.cssText =
      'position:fixed;' +
      'left:' + (x - size / 2) + 'px;' +
      'top:' + (y - size / 2) + 'px;' +
      'pointer-events:none;' +
      'z-index:99998;' +
      'font-size:' + size + 'px;' +
      'opacity:' + (0.5 + Math.random() * 0.5) + ';' +
      'animation:snowflakeFall ' + duration + 's linear forwards;' +
      '--drift:' + drift + 'px;' +
      '--start-rot:' + Math.floor(Math.random() * 360) + 'deg;';

    document.body.appendChild(el);
    activeSnowflakes.push(el);

    while (activeSnowflakes.length > CONFIG.maxSnowflakes) {
      var old = activeSnowflakes.shift();
      if (old && old.parentNode) old.parentNode.removeChild(old);
    }

    setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
      var idx = activeSnowflakes.indexOf(el);
      if (idx >= 0) activeSnowflakes.splice(idx, 1);
    }, (duration + 0.2) * 1000);
  }

  document.addEventListener('mousemove', function (e) {
    var now = Date.now();
    if (now - lastSnowflakeTime < CONFIG.snowflakeInterval) return;
    lastSnowflakeTime = now;
    spawnSnowflake(e.clientX, e.clientY);
  });

  document.addEventListener('touchmove', function () {
    lastSnowflakeTime = Date.now() + 9999;
  });

  // ============ 字数统计 & 阅读时间 ============

  /**
   * 统计页面正文的估计字数，并在标题下显示阅读时间。
   * 中文按字符数、英文按单词数分别计算。
   */
  function addReadingInfo() {
    // 欢迎页（全屏封面）跳过，不显示字数和阅读时间
    if (document.querySelector('.hero')) return;

    var content = document.querySelector('.md-content__inner');
    if (!content) return;

    var text = content.textContent || '';

    // 中文字符（含 CJK 统一汉字）
    var cjkChars = (text.match(/[一-鿿㐀-䶿豈-﫿]/g) || []).length;
    // 英文单词
    var engWords = (text.match(/[a-zA-Z]+/g) || []).length;
    // 数字也算
    var numbers = (text.match(/[0-9]+/g) || []).length;

    var totalChars = cjkChars + engWords + numbers;
    // 阅读速度：中文 ~400 字/分钟，英文 ~200 词/分钟
    var readingMin = Math.max(1, Math.ceil(cjkChars / 400 + engWords / 200 + numbers / 400));

    var h1 = content.querySelector('h1');
    if (!h1) return;

    // 避免重复插入
    if (content.querySelector('.reading-info')) return;

    var info = document.createElement('div');
    info.className = 'reading-info';
    info.innerHTML =
      '<span class="reading-info-item">📊 约 <strong>' + totalChars + '</strong> 字</span>' +
      '<span class="reading-info-divider">·</span>' +
      '<span class="reading-info-item">⏱️ 约 <strong>' + readingMin + '</strong> 分钟</span>';

    h1.insertAdjacentElement('afterend', info);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', addReadingInfo);
  } else {
    addReadingInfo();
  }

  // ============ 绩点点击揭示 ============

  /**
   * 点击 "绩慎！！" 可查看/隐藏实际绩点。
   * 每个课程页面的绩点独立切换，互不影响。
   * 绩点值存储在 data-grade 属性中，修改时改 HTML 里的 data-grade="..." 即可。
   */
  document.addEventListener('click', function (e) {
    var gp = e.target.closest('.grade-point');
    if (!gp) return;

    var grade = gp.getAttribute('data-grade');
    if (gp.classList.contains('revealed')) {
      // 已揭示 → 隐藏回去
      gp.textContent = '绩慎！！';
      gp.classList.remove('revealed');
    } else {
      // 隐藏中 → 显示绩点
      gp.textContent = grade;
      gp.classList.add('revealed');
    }
  });

})();
