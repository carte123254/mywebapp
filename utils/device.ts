import { Device } from '../types';

export const getDeviceId = (): string => {
    let deviceId = localStorage.getItem('device-uuid');
    if (!deviceId) {
        deviceId = crypto.randomUUID();
        localStorage.setItem('device-uuid', deviceId);
    }
    return deviceId;
};

export const getDeviceName = (): string => {
    const ua = navigator.userAgent;
    let os = 'Unknown OS';
    if (ua.indexOf('Win') !== -1) os = 'Windows';
    if (ua.indexOf('Mac') !== -1) os = 'macOS';
    if (ua.indexOf('Linux') !== -1) os = 'Linux';
    if (ua.indexOf('Android') !== -1) os = 'Android';
    if (ua.indexOf('like Mac') !== -1) os = 'iOS';

    let browser = 'Unknown Browser';
    // FIX: Improved browser detection logic to correctly identify Edge and handle user-agent overlaps.
    // Check for Edge first, as its user-agent often contains 'Chrome' and 'Safari'.
    if (ua.indexOf("Edg/") !== -1) {
        browser = 'Edge';
    } else if (ua.indexOf('Chrome') !== -1) {
        browser = 'Chrome';
    } else if (ua.indexOf('Safari') !== -1) {
        browser = 'Safari';
    } else if (ua.indexOf('Firefox') !== -1) {
        browser = 'Firefox';
    } else if (ua.indexOf('MSIE') !== -1 || ua.indexOf('Trident/') !== -1) {
        browser = 'Internet Explorer';
    }
    
    return `${os} (${browser})`;
};

export const isIOS = (): boolean => {
    return /iPad|iPhone|iPod/.test(navigator.userAgent);
};