/**
 * 视觉效果管理器 - 统一管理动画和视觉交互效果
 */
class VisualEffectsManager {
    constructor() {
        this.animationsEnabled = true;
        this.reducedMotion = false;
        this.observers = new Map();
        this.activeAnimations = new Set();
        
        this.init();
    }

    /**
     * 初始化视觉效果管理器
     */
    async init() {
        try {
            // 检查用户偏好设置
            this.checkReducedMotionPreference();
            
            // 从存储中加载设置
            const result = await chrome.storage.sync.get(['animationsEnabled']);
            this.animationsEnabled = result.animationsEnabled !== false;
            
            // 设置交叉观察器
            this.setupIntersectionObserver();
            
            // 监听偏好设置变化
            this.watchPreferences();
            
            console.log('视觉效果管理器初始化完成');
        } catch (error) {
            console.error('视觉效果管理器初始化失败:', error);
        }
    }

    /**
     * 检查减少动画偏好设置
     */
    checkReducedMotionPreference() {
        const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
        this.reducedMotion = mediaQuery.matches;
        
        // 根据偏好设置更新动画状态
        if (this.reducedMotion) {
            this.animationsEnabled = false;
            document.documentElement.classList.add('reduced-motion');
        }
    }

    /**
     * 监听偏好设置变化
     */
    watchPreferences() {
        const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
        mediaQuery.addEventListener('change', () => {
            this.checkReducedMotionPreference();
        });
    }

    /**
     * 设置交叉观察器用于进入动画
     */
    setupIntersectionObserver() {
        const options = {
            root: null,
            rootMargin: '0px 0px -50px 0px',
            threshold: 0.1
        };

        this.intersectionObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    this.triggerEnterAnimation(entry.target);
                }
            });
        }, options);
    }

    /**
     * 启用/禁用动画
     */
    async setAnimationsEnabled(enabled) {
        this.animationsEnabled = enabled && !this.reducedMotion;
        
        // 保存设置
        await chrome.storage.sync.set({ animationsEnabled: enabled });
        
        // 更新DOM类
        if (this.animationsEnabled) {
            document.documentElement.classList.remove('no-animations');
        } else {
            document.documentElement.classList.add('no-animations');
        }
        
        console.log('动画已', this.animationsEnabled ? '启用' : '禁用');
    }

    /**
     * 检查动画是否启用
     */
    areAnimationsEnabled() {
        return this.animationsEnabled && !this.reducedMotion;
    }

    /**
     * 添加进入动画观察
     */
    observeForAnimation(element) {
        if (this.intersectionObserver && element) {
            this.intersectionObserver.observe(element);
        }
    }

    /**
     * 移除进入动画观察
     */
    unobserveForAnimation(element) {
        if (this.intersectionObserver && element) {
            this.intersectionObserver.unobserve(element);
        }
    }

    /**
     * 触发进入动画
     */
    triggerEnterAnimation(element) {
        if (!this.areAnimationsEnabled()) return;

        // 添加进入动画类
        element.classList.add('animate-slide-in-up');
        
        // 动画完成后清理
        const handleAnimationEnd = () => {
            element.classList.remove('animate-slide-in-up');
            element.removeEventListener('animationend', handleAnimationEnd);
        };
        
        element.addEventListener('animationend', handleAnimationEnd);
    }

    /**
     * 淡入动画
     */
    fadeIn(element, duration = 300) {
        if (!this.areAnimationsEnabled()) {
            element.style.opacity = '1';
            return Promise.resolve();
        }

        return new Promise(resolve => {
            element.style.opacity = '0';
            element.style.transition = `opacity ${duration}ms ease-out`;
            
            // 强制重排
            element.offsetHeight;
            
            element.style.opacity = '1';
            
            const handleTransitionEnd = () => {
                element.removeEventListener('transitionend', handleTransitionEnd);
                element.style.transition = '';
                resolve();
            };
            
            element.addEventListener('transitionend', handleTransitionEnd);
            
            // 备用超时
            setTimeout(resolve, duration + 50);
        });
    }

    /**
     * 淡出动画
     */
    fadeOut(element, duration = 300) {
        if (!this.areAnimationsEnabled()) {
            element.style.opacity = '0';
            return Promise.resolve();
        }

        return new Promise(resolve => {
            element.style.transition = `opacity ${duration}ms ease-in`;
            element.style.opacity = '0';
            
            const handleTransitionEnd = () => {
                element.removeEventListener('transitionend', handleTransitionEnd);
                element.style.transition = '';
                resolve();
            };
            
            element.addEventListener('transitionend', handleTransitionEnd);
            
            // 备用超时
            setTimeout(resolve, duration + 50);
        });
    }

    /**
     * 滑入动画
     */
    slideIn(element, direction = 'up', duration = 300) {
        if (!this.areAnimationsEnabled()) {
            element.style.transform = 'none';
            element.style.opacity = '1';
            return Promise.resolve();
        }

        return new Promise(resolve => {
            const transforms = {
                up: 'translateY(20px)',
                down: 'translateY(-20px)',
                left: 'translateX(20px)',
                right: 'translateX(-20px)'
            };

            element.style.transform = transforms[direction] || transforms.up;
            element.style.opacity = '0';
            element.style.transition = `all ${duration}ms ease-out`;
            
            // 强制重排
            element.offsetHeight;
            
            element.style.transform = 'none';
            element.style.opacity = '1';
            
            const handleTransitionEnd = () => {
                element.removeEventListener('transitionend', handleTransitionEnd);
                element.style.transition = '';
                resolve();
            };
            
            element.addEventListener('transitionend', handleTransitionEnd);
            
            // 备用超时
            setTimeout(resolve, duration + 50);
        });
    }

    /**
     * 缩放动画
     */
    scale(element, fromScale = 0.9, toScale = 1, duration = 300) {
        if (!this.areAnimationsEnabled()) {
            element.style.transform = `scale(${toScale})`;
            return Promise.resolve();
        }

        return new Promise(resolve => {
            element.style.transform = `scale(${fromScale})`;
            element.style.transition = `transform ${duration}ms ease-out`;
            
            // 强制重排
            element.offsetHeight;
            
            element.style.transform = `scale(${toScale})`;
            
            const handleTransitionEnd = () => {
                element.removeEventListener('transitionend', handleTransitionEnd);
                element.style.transition = '';
                resolve();
            };
            
            element.addEventListener('transitionend', handleTransitionEnd);
            
            // 备用超时
            setTimeout(resolve, duration + 50);
        });
    }

    /**
     * 波纹效果
     */
    ripple(element, event) {
        if (!this.areAnimationsEnabled()) return;

        const rect = element.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const x = event.clientX - rect.left - size / 2;
        const y = event.clientY - rect.top - size / 2;

        const ripple = document.createElement('div');
        ripple.style.cssText = `
            position: absolute;
            width: ${size}px;
            height: ${size}px;
            left: ${x}px;
            top: ${y}px;
            background: rgba(255, 255, 255, 0.3);
            border-radius: 50%;
            transform: scale(0);
            animation: ripple 0.6s linear;
            pointer-events: none;
        `;

        // 确保父元素有相对定位
        if (getComputedStyle(element).position === 'static') {
            element.style.position = 'relative';
        }
        
        element.appendChild(ripple);

        // 动画完成后移除
        setTimeout(() => {
            if (ripple.parentNode) {
                ripple.parentNode.removeChild(ripple);
            }
        }, 600);
    }

    /**
     * 震动效果
     */
    shake(element, intensity = 4, duration = 500) {
        if (!this.areAnimationsEnabled()) return Promise.resolve();

        return new Promise(resolve => {
            const originalTransform = element.style.transform;
            let startTime = null;

            const animate = (timestamp) => {
                if (!startTime) startTime = timestamp;
                const elapsed = timestamp - startTime;
                const progress = elapsed / duration;

                if (progress < 1) {
                    const offset = Math.sin(progress * Math.PI * 10) * intensity * (1 - progress);
                    element.style.transform = `${originalTransform} translateX(${offset}px)`;
                    requestAnimationFrame(animate);
                } else {
                    element.style.transform = originalTransform;
                    resolve();
                }
            };

            requestAnimationFrame(animate);
        });
    }

    /**
     * 高亮效果
     */
    highlight(element, color = 'var(--color-primary-light)', duration = 1000) {
        if (!this.areAnimationsEnabled()) return Promise.resolve();

        return new Promise(resolve => {
            const originalBackground = element.style.backgroundColor;
            element.style.backgroundColor = color;
            element.style.transition = `background-color ${duration}ms ease-out`;

            setTimeout(() => {
                element.style.backgroundColor = originalBackground;
                setTimeout(() => {
                    element.style.transition = '';
                    resolve();
                }, duration);
            }, 100);
        });
    }

    /**
     * 脉冲效果
     */
    pulse(element, scale = 1.05, duration = 1000) {
        if (!this.areAnimationsEnabled()) return;

        element.style.animation = `pulse ${duration}ms ease-in-out infinite`;
        
        return {
            stop: () => {
                element.style.animation = '';
            }
        };
    }

    /**
     * 弹跳效果
     */
    bounce(element) {
        if (!this.areAnimationsEnabled()) return Promise.resolve();

        return new Promise(resolve => {
            element.classList.add('animate-bounce');
            
            const handleAnimationEnd = () => {
                element.classList.remove('animate-bounce');
                element.removeEventListener('animationend', handleAnimationEnd);
                resolve();
            };
            
            element.addEventListener('animationend', handleAnimationEnd);
        });
    }

    /**
     * 序列动画
     */
    async sequence(animations) {
        for (const animation of animations) {
            await animation();
        }
    }

    /**
     * 并行动画
     */
    parallel(animations) {
        return Promise.all(animations.map(animation => animation()));
    }

    /**
     * 延迟执行
     */
    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    /**
     * 停止所有动画
     */
    stopAllAnimations() {
        this.activeAnimations.forEach(animation => {
            if (animation.stop) {
                animation.stop();
            }
        });
        this.activeAnimations.clear();
    }

    /**
     * 销毁视觉效果管理器
     */
    destroy() {
        // 停止所有动画
        this.stopAllAnimations();
        
        // 清理观察器
        if (this.intersectionObserver) {
            this.intersectionObserver.disconnect();
        }
        
        // 清理其他资源
        this.observers.clear();
        
        console.log('视觉效果管理器已销毁');
    }
}

// 导出视觉效果管理器
window.VisualEffectsManager = VisualEffectsManager;