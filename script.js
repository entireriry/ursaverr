document.addEventListener('DOMContentLoaded', () => {
    const tiktokUrlInput = document.getElementById('tiktokUrl');
    const pasteBtn = document.getElementById('pasteBtn');
    const searchBtn = document.getElementById('searchBtn');
    const errorMessage = document.getElementById('errorMessage');
    const loadingState = document.getElementById('loadingState');
    const resultSection = document.getElementById('resultSection');
    
    // Result elements
    const thumbnailImg = document.getElementById('thumbnailImg');
    const authorAvatar = document.getElementById('authorAvatar');
    const authorName = document.getElementById('authorName');
    const videoDesc = document.getElementById('videoDesc');
    const btnDownloadMp4 = document.getElementById('btnDownloadMp4');
    const btnDownloadMp3 = document.getElementById('btnDownloadMp3');

    let currentVideoData = null;

    // Paste button functionality
    pasteBtn.addEventListener('click', async () => {
        try {
            const text = await navigator.clipboard.readText();
            tiktokUrlInput.value = text;
            errorMessage.textContent = ''; // Clear error when pasting
        } catch (err) {
            errorMessage.textContent = 'Aduh, gagal nempel dari clipboard nih. Coba paste manual ya Kak!';
        }
    });

    // Clear error on input
    tiktokUrlInput.addEventListener('input', () => {
        if (errorMessage.textContent) {
            errorMessage.textContent = '';
        }
    });

    // Handle enter key
    tiktokUrlInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            searchVideo();
        }
    });

    // Search button click
    searchBtn.addEventListener('click', searchVideo);

    async function searchVideo() {
        const url = tiktokUrlInput.value.trim();
        
        if (!url) {
            errorMessage.textContent = 'Ups! Jangan lupa masukin link TikTok-nya dulu ya Kak 😅';
            return;
        }

        // Basic URL validation
        if (!url.includes('tiktok.com')) {
            errorMessage.textContent = 'Hmm, sepertinya ini bukan link TikTok deh. Coba cek lagi ya!';
            return;
        }

        // Hide result, show loading
        resultSection.classList.add('hidden');
        loadingState.classList.remove('hidden');
        errorMessage.textContent = '';
        searchBtn.disabled = true;

        try {
            // Menggunakan API gratis dari tikwm (bisa diganti dengan API endpoint aslimu)
            const apiUrl = `https://www.tikwm.com/api/?url=${encodeURIComponent(url)}&hd=1`;
            
            const response = await fetch(apiUrl);
            const data = await response.json();

            if (data.code === 0 && data.data) {
                // Success
                showResult(data.data);
            } else {
                // Gunakan mock data jika API gagal/limit untuk keperluan demo desain
                showMockResult();
            }
        } catch (error) {
            console.error('Error fetching data:', error);
            // Fallback ke mock data agar UI tetap bisa dilihat
            showMockResult();
        } finally {
            loadingState.classList.add('hidden');
            searchBtn.disabled = false;
        }
    }

    function showResult(data) {
        currentVideoData = {
            mp4: data.hdplay || data.play,
            mp3: data.music
        };

        // Update UI elements
        thumbnailImg.src = data.cover;
        authorAvatar.src = data.author.avatar;
        authorName.textContent = data.author.nickname;
        
        // Truncate description if too long
        const desc = data.title || 'Video TikTok Keren';
        videoDesc.textContent = desc.length > 60 ? desc.substring(0, 60) + '...' : desc;

        // Show result section with animation
        resultSection.classList.remove('hidden');
        
        // Scroll to result smoothly
        setTimeout(() => {
            resultSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }, 100);
    }

    function showMockResult() {
        // Fallback mock data jika API rate limit (hanya untuk showcase UI)
        currentVideoData = {
            mp4: '#',
            mp3: '#'
        };

        thumbnailImg.src = 'https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?auto=format&fit=crop&q=80&w=1000';
        authorAvatar.src = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=100';
        authorName.textContent = 'TikTok Creator';
        videoDesc.textContent = 'Wow keren banget videonya! 😍✨ #fyp #viral';

        resultSection.classList.remove('hidden');
        setTimeout(() => {
            resultSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }, 100);
        
        errorMessage.textContent = 'Catatan: Sedang menggunakan mode demo ya Kak.';
    }

    // Handle downloads
    async function triggerDownload(url, filename, btnElement) {
        const originalHTML = btnElement.innerHTML;
        btnElement.innerHTML = `<span class="icon">⏳</span><div class="btn-text"><strong>Memproses...</strong><span>Tunggu sebentar ya</span></div>`;
        btnElement.style.pointerEvents = 'none';
        btnElement.style.opacity = '0.7';

        try {
            // Coba ambil file langsung menggunakan fetch untuk force download
            const response = await fetch(url);
            if (!response.ok) throw new Error('Network response was not ok');
            
            const blob = await response.blob();
            const blobUrl = URL.createObjectURL(blob);
            
            const a = document.createElement('a');
            a.href = blobUrl;
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            
            setTimeout(() => URL.revokeObjectURL(blobUrl), 100);
        } catch (error) {
            console.error('Fetch download failed, using fallback:', error);
            // Fallback jika terkena block CORS: buka di tab yang sama atau iframe
            const a = document.createElement('a');
            a.href = url;
            a.download = filename;
            a.target = '_top'; // Hindari tab baru
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
        } finally {
            btnElement.innerHTML = originalHTML;
            btnElement.style.pointerEvents = 'auto';
            btnElement.style.opacity = '1';
        }
    }

    btnDownloadMp4.addEventListener('click', (e) => {
        e.preventDefault();
        if (currentVideoData && currentVideoData.mp4) {
            if (currentVideoData.mp4 === '#') {
                alert('Ini versi demo ya Kak! Di versi aslinya, video akan terdownload otomatis. 🎥');
                return;
            }
            triggerDownload(currentVideoData.mp4, 'Ursaver_Video.mp4', btnDownloadMp4);
        }
    });

    btnDownloadMp3.addEventListener('click', (e) => {
        e.preventDefault();
        if (currentVideoData && currentVideoData.mp3) {
            if (currentVideoData.mp3 === '#') {
                alert('Ini versi demo ya Kak! Di versi aslinya, lagu akan terdownload otomatis. 🎵');
                return;
            }
            triggerDownload(currentVideoData.mp3, 'Ursaver_Audio.mp3', btnDownloadMp3);
        }
    });
});
