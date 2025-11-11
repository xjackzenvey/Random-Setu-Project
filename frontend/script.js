const IMAGE_API_URL = '/api/getRandom';
let R18Enabled = 0;
const displayImage = document.getElementById('display-image');
const tagsList = document.getElementById('tags-list');
const fetchButton = document.getElementById('fetch-button');
const loadingIndicator = document.getElementById('loading-indicator');
const messageBox = document.getElementById('message-box');
const ErrorImageHolderUrl = '/assets/errholder.webp'


// 模态信息框显示函数 (代替 alert())
function showMessage(message, type = 'error', duration = 3000) {
    messageBox.textContent = message;
    messageBox.className = 'fixed bottom-4 right-4 p-3 rounded-lg shadow-xl z-50 transition-opacity duration-300';

    if (type === 'error') {
        messageBox.classList.add('bg-red-600', 'text-white');
    } else if (type === 'success') {
        messageBox.classList.add('bg-green-600', 'text-white');
    }

    // Show animation
    messageBox.classList.remove('hidden', 'opacity-0');
    messageBox.classList.add('opacity-100');

    setTimeout(() => {
        // Hide animation
        messageBox.classList.remove('opacity-100');
        messageBox.classList.add('opacity-0');
        // Hide element after transition
        setTimeout(() => {
            messageBox.classList.add('hidden');
        }, 300);
    }, duration);
}

// ========================
// 工具函数：带指数退避的 fetch
// ========================
async function fetchWithExponentialBackoff(url, maxRetries = 3) {
    let response = null;
    for (let i = 0; i < maxRetries; i++) {
        try {
            response = await fetch(`${url}?r18=${R18Enabled}`);
            if (response.ok) return response;
        } catch (err) {
            if (i === maxRetries - 1) throw err;
            await new Promise(resolve => setTimeout(resolve, Math.pow(2, i) * 1000));
        }
    }
    throw new Error(`HTTP 错误！状态码: ${response ? response.status : '无响应'}`);
}

// ========================
// 数据解析：验证并提取图像 URL 与标签
// ========================
function parseApiResponse(jsonResponse) {
    if (jsonResponse.code !== 200 || !jsonResponse.data || !jsonResponse.data.ImageUrl) {
        throw new Error('API返回数据格式不正确或状态码非200。');
    }
    return {
        imageUrl: jsonResponse.data.ImageUrl,
        tags: jsonResponse.data.tags || []
    };
}

// ========================
// 图像加载器：确保图像加载完成后再更新 UI
// ========================
function loadImageWithFallback(imageUrl, displayElement, onLoaded, onError) {
    const tempImg = new Image();
    tempImg.onload = () => {
        displayElement.src = imageUrl;
        onLoaded();
    };
    tempImg.onerror = () => {
        displayElement.src = ErrorImageHolderUrl;
        onError();
    };
    tempImg.src = imageUrl;
}

// ========================
// 更新标签列表
// ========================
function updateTagsList(tagsListElement, tags) {
    tagsListElement.innerHTML = '';
    if (tags.length > 0) {
        tags.forEach(tag => {
            const tagElement = document.createElement('span');
            tagElement.className = 'inline-block bg-primary/20 text-primary border border-primary/50 text-sm px-3 py-1 rounded-full font-medium transition-transform transform hover:scale-105 cursor-default';
            tagElement.textContent = `#${tag}`;
            tagsListElement.appendChild(tagElement);
        });
    } else {
        tagsListElement.innerHTML = '<p class="text-gray-400">该图像没有可用的标签。</p>';
    }
}

// ========================
// UI 状态管理
// ========================
function setUIState({ isLoading, displayElement, buttonElement, loadingIndicator }) {
    if (isLoading) {
        buttonElement.disabled = true;
        buttonElement.textContent = '加载中...';
        loadingIndicator.classList.remove('hidden');
        displayElement.classList.add('opacity-0');
    } else {
        loadingIndicator.classList.add('hidden');
        buttonElement.disabled = false;
        buttonElement.textContent = '获取随机图像';
    }
}

// 修改主标题和副标题
function updateTitleandSubtitle(data) {

    if (data == {}) {
        mainTitle.textContent = 'Random Setu Proj.';
        subTitle.textContent = '点击按钮获取一张新图像及其相关标签。';
        return;
    }


    const pid = data.pid || '未知';
    const uid = data.uid || '未知';
    const author = data.author || '未知';
    const title = data.title || '无标题';

    const mainTitle = document.getElementById('mainTitle');
    const subTitle = document.getElementById('subTitle');

    mainTitle.textContent = title;
    subTitle.textContent = `PID: ${pid} | UID: ${uid} | 作者: ${author}`;
}

// ========================
// 主逻辑：获取并显示随机图像
// ========================
async function fetchRandomImage() {
    const displayElement = displayImage;
    const buttonElement = fetchButton;
    const loadingIndicatorEl = loadingIndicator;
    const tagsListElement = tagsList;

    setUIState({
        isLoading: true,
        displayElement,
        buttonElement,
        loadingIndicator: loadingIndicatorEl
    });

    try {
        // 1. 发起请求并解析数据
        const response = await fetchWithExponentialBackoff(IMAGE_API_URL);
        const jsonResponse = await response.json();
        const { imageUrl, tags } = parseApiResponse(jsonResponse);

        // 2. 加载图像并更新界面
        loadImageWithFallback(
            imageUrl,
            displayElement,
            () => {
                setTimeout(() => displayElement.classList.remove('opacity-0'), 50);
            },
            () => {
                displayElement.classList.remove('opacity-0');
                console.log(imageUrl);
                showMessage('新图像加载失败，已使用占位图。', 'error');
            }
        );

        updateTitleandSubtitle(jsonResponse.data);

        // 3. 更新标签
        updateTagsList(tagsListElement, tags);

    } catch (error) {
        console.error('获取图像失败:', error);
        showMessage(`获取图像失败: ${error.message}`, 'error');
        updateTitleandSubtitle({});

        // 显示错误占位图
        displayElement.src = ErrorImageHolderUrl;
        tagsListElement.innerHTML = '<p class="text-red-400">无法加载标签。</p>';
        displayElement.classList.remove('opacity-0');
    } finally {
        setUIState({
            isLoading: false,
            displayElement,
            buttonElement,
            loadingIndicator: loadingIndicatorEl
        });
    }
}


// ========================
// 事件绑定与初始化
// ========================
fetchButton.addEventListener('click', fetchRandomImage);

// 双击图片开启隐藏 R18 功能
document.getElementById('display-image').addEventListener('dblclick', () => {
    R18Enabled = R18Enabled ? 0 : 1;
    const status = R18Enabled ? '已启用' : '已禁用';
    showMessage(`R18 功能${status}`, 'success', 2000);
});

window.addEventListener('load', () => {
    fetchRandomImage();
});


