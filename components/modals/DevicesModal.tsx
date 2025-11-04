import React, { useState, useEffect } from 'react';
import { Device, Plan } from '../../types';
import { XIcon, AppleIcon, WindowsIcon, LinuxIcon, AndroidIcon, TrashIcon, DesktopComputerIcon } from '../../constants';
import { ConfirmationModal } from './ConfirmationModal';

interface DevicesModalProps {
    isOpen: boolean;
    onClose: () => void;
    devices: Device[];
    currentDeviceId: string;
    plan: Plan;
    onUpgrade: () => void;
    onRemoveDevice: (deviceId: string) => void;
    onRemoveOtherDevices: () => void;
    onShowToast: (message: string) => void;
}

const timeAgo = (isoString: string): string => {
    const date = new Date(isoString);
    const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
    if (seconds < 60) return "Just now";
    let interval = seconds / 31536000;
    if (interval > 1) return Math.floor(interval) + " years ago";
    interval = seconds / 2592000;
    if (interval > 1) return Math.floor(interval) + " months ago";
    interval = seconds / 86400;
    if (interval > 1) return Math.floor(interval) + " days ago";
    interval = seconds / 3600;
    if (interval > 1) return Math.floor(interval) + " hours ago";
    interval = seconds / 60;
    if (interval > 1) return Math.floor(interval) + " minutes ago";
    return Math.floor(seconds) + " seconds ago";
}

const getDeviceInfo = (deviceName: string) => {
    const name = deviceName.toLowerCase();
    
    // OS Detection
    let platform = 'Unknown OS';
    let osIcon = <DesktopComputerIcon className="w-5 h-5" />; // 20x20
    
    if (name.includes('mac') || name.includes('ios')) {
        platform = name.includes('mac') ? 'macOS' : 'iOS';
        osIcon = <AppleIcon className="w-5 h-5" />;
    } else if (name.includes('win')) {
        platform = 'Windows';
        osIcon = <WindowsIcon className="w-5 h-5" />;
    } else if (name.includes('linux')) {
        platform = 'Linux';
        osIcon = <LinuxIcon className="w-5 h-5" />;
    } else if (name.includes('android')) {
        platform = 'Android';
        osIcon = <AndroidIcon className="w-5 h-5" />;
    }
    
    return { platform, osIcon };
};

export const DevicesModal: React.FC<DevicesModalProps> = ({ isOpen, onClose, devices, currentDeviceId, plan, onUpgrade, onRemoveDevice, onRemoveOtherDevices, onShowToast }) => {
    const [deviceToRemove, setDeviceToRemove] = useState<Device | null>(null);
    const [isConfirmingSignOut, setIsConfirmingSignOut] = useState(false);
    
    const [render, setRender] = useState(isOpen);
    const [show, setShow] = useState(false);

    useEffect(() => {
        if (isOpen) {
            setRender(true);
            const timer = setTimeout(() => setShow(true), 10);
            return () => clearTimeout(timer);
        } else {
            setShow(false);
            const timer = setTimeout(() => {
                setRender(false);
                setDeviceToRemove(null);
                setIsConfirmingSignOut(false);
            }, 300);
            return () => clearTimeout(timer);
        }
    }, [isOpen]);

    if (!render) {
        return null;
    }

    const handleRemoveConfirmed = () => {
        if (deviceToRemove) {
            onRemoveDevice(deviceToRemove.id);
            onShowToast('Device removed successfully.');
        }
        setDeviceToRemove(null);
    };

    const handleSignOutConfirmed = () => {
        onRemoveOtherDevices();
        setIsConfirmingSignOut(false);
    };

    return (
        <>
            <div 
                className={`fixed inset-0 flex items-center justify-center z-50 transition-opacity duration-300 bg-black/40 backdrop-blur-sm ${show ? 'opacity-100' : 'opacity-0'}`}
                onClick={onClose}
            >
                <div 
                    className={`bg-card-white dark:bg-dark-card rounded-2xl shadow-xl w-full max-w-md transform transition-all duration-300 ease-out ${show ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}
                    onClick={e => e.stopPropagation()}
                >
                    <div className="flex justify-between items-center p-4">
                        <div>
                            <h2 className="text-lg font-bold text-text-primary dark:text-white">Connected Devices</h2>
                            <p className="text-sm text-text-tertiary">Manage your logged in devices.</p>
                        </div>
                        <button onClick={onClose} className="p-2 rounded-full text-text-tertiary hover:text-text-primary dark:hover:text-white transition">
                            <XIcon className="w-5 h-5" />
                        </button>
                    </div>
                    <div className="p-4 pt-0">
                        <div className="flex flex-col gap-3 max-h-80 overflow-y-auto pr-2">
                            {devices.map(device => {
                                const isCurrent = device.id === currentDeviceId;
                                const { platform, osIcon } = getDeviceInfo(device.name);

                                return (
                                    <div key={device.id} className="group flex items-center justify-between p-3 bg-background-light dark:bg-dark-background rounded-lg">
                                        <div className="flex items-center gap-4">
                                            <div className="flex items-center text-text-secondary dark:text-text-tertiary">
                                                {osIcon}
                                            </div>
                                            <div>
                                                <p className="font-bold text-sm text-text-primary dark:text-white">
                                                    {platform}
                                                    {isCurrent && <span className="ml-2 text-xs font-semibold text-green-600 dark:text-green-400">(This Device)</span>}
                                                </p>
                                                <p className="text-xs text-text-tertiary">
                                                    Last seen: {timeAgo(device.last_seen)}
                                                </p>
                                            </div>
                                        </div>
                                        
                                        {!isCurrent && (
                                            <button 
                                                onClick={() => setDeviceToRemove(device)}
                                                className="flex-shrink-0 ml-2 p-2 rounded-full text-text-tertiary hover:bg-brand-red/10 hover:text-brand-red transition-all duration-200 opacity-0 group-hover:opacity-100 focus:opacity-100"
                                                aria-label={`Remove device ${device.name}`}
                                            >
                                                <TrashIcon className="w-4 h-4" />
                                            </button>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                        
                        {plan === Plan.FREE && (
                            <div className="mt-4 text-center p-4 bg-brand-red/10 rounded-lg">
                                <p className="text-sm text-brand-red mb-3">Sync across all your devices seamlessly with our Premium plan.</p>
                                <button onClick={onUpgrade} className="py-2 px-5 bg-brand-red hover:opacity-90 text-white font-bold rounded-full transition text-sm">
                                    Upgrade Now
                                </button>
                            </div>
                        )}

                        {devices.length > 1 && (
                            <div className="mt-4 pt-4 border-t border-black/5 dark:border-white/10 text-center">
                                <button 
                                    onClick={() => setIsConfirmingSignOut(true)}
                                    className="text-sm font-semibold text-text-tertiary hover:text-brand-red transition"
                                >
                                    Sign out of all other devices
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
            <ConfirmationModal
                isOpen={!!deviceToRemove}
                onClose={() => setDeviceToRemove(null)}
                onConfirm={handleRemoveConfirmed}
                title="Remove Device?"
                message={`Are you sure you want to remove "${deviceToRemove?.name || 'this device'}"? You will be signed out on this device.`}
                confirmText="Remove"
                confirmButtonClass="bg-red-600 hover:bg-red-700"
            />
             <ConfirmationModal
                isOpen={isConfirmingSignOut}
                onClose={() => setIsConfirmingSignOut(false)}
                onConfirm={handleSignOutConfirmed}
                title="Sign Out Everywhere Else?"
                message="This will sign you out of all devices except for this one. You will need to sign in again on those devices."
                confirmText="Sign Out"
            />
        </>
    );
};