
import React, { useState } from 'react';
import { User } from 'firebase/auth';
import { Plan } from '../types';
import { ArrowLeftIcon, CheckIcon } from '../constants';
import { ConfirmationModal } from './modals/ConfirmationModal';


interface UpgradePageProps {
    onBack: () => void;
    currentPlan: Plan;
    currentUser: User | null;
    userData: any | null;
    onStartPurchase: (plan: Plan, url: string) => void;
    onStartTrial: () => void;
    onManageSubscription: () => void;
    onGoToSettings: () => void;
}

const stripeLinks = {
    [Plan.PRO]: {
        monthly: 'https://buy.stripe.com/test_dRmfZi6v284vfFZ1X70RG00',
        yearly: 'https://buy.stripe.com/test_00w8wQ5qY2KbeBVbxH0RG04',
    },
    [Plan.ULTIMATE]: {
        monthly: 'https://buy.stripe.com/test_fZu7sM1aI0C365pgS10RG02',
        yearly: 'https://buy.stripe.com/test_3cIcN68Da4Sj79tfNX0RG07',
    },
};

const Feature: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <li className="flex items-start gap-3">
        <div className="w-5 h-5 flex-shrink-0 bg-green-500/20 rounded-full flex items-center justify-center mt-0.5">
            <CheckIcon className="w-3 h-3 text-green-500" />
        </div>
        <span className="text-sm text-text-secondary dark:text-text-tertiary">{children}</span>
    </li>
);

interface PlanCardProps {
    plan: Plan;
    title: string;
    description: string;
    price: number;
    billingCycle: 'monthly' | 'yearly';
    features: string[];
    isPopular?: boolean;
    currentPlan: Plan;
    onUpgradeClick: (plan: Plan) => void;
    isTrialAvailable: boolean;
    onStartTrialClick: (plan: Plan) => void;
    onManageSubscription: () => void;
    colorClasses: {
        border: string;
        bg: string;
        text: string;
        button: string;
        badge: string;
    };
}

const PlanCard: React.FC<PlanCardProps> = ({ plan, title, description, price, billingCycle, features, isPopular, currentPlan, onUpgradeClick, isTrialAvailable, onStartTrialClick, onManageSubscription, colorClasses }) => {
    
    const renderButton = () => {
        const baseButtonClass = "w-full py-3 px-6 font-bold rounded-lg mt-auto transition h-12 flex items-center justify-center";
        const isCurrent = plan === currentPlan;
        const isPaidUser = currentPlan !== Plan.FREE;

        if (isCurrent) {
            return <button disabled className={`${baseButtonClass} bg-background-light dark:bg-dark-background text-text-tertiary cursor-default`}>Your Current Plan</button>;
        }

        if (isPaidUser) {
            if (plan !== Plan.FREE) {
                 const text = `Change to ${title}`;
                 return <button onClick={() => onUpgradeClick(plan)} className={`${baseButtonClass} ${colorClasses.button} text-white hover:opacity-90`}>{text}</button>;
            } 
            else {
                const text = 'Switch to Free';
                return <button onClick={onManageSubscription} className={`${baseButtonClass} bg-background-light dark:bg-dark-background text-text-primary dark:text-card-white hover:bg-black/5 dark:hover:bg-white/5`}>{text}</button>;
            }
        }

        if (plan === Plan.PRO && isTrialAvailable) {
            return <button onClick={() => onStartTrialClick(plan)} className={`${baseButtonClass} ${colorClasses.button} text-white hover:opacity-90`}>Start 7-Day Free Trial</button>;
        }
        
        if (plan !== Plan.FREE) {
            return <button onClick={() => onUpgradeClick(plan)} className={`${baseButtonClass} ${colorClasses.button} text-white hover:opacity-90`}>Upgrade to {title}</button>;
        }
        
        return null;
    };


    return (
        <div className={`relative flex flex-col bg-card-white dark:bg-dark-card rounded-xl p-6 border shadow-[0_2px_8px_rgba(0,0,0,0.08)] transition-transform duration-300 ${isPopular ? `${colorClasses.border} shadow-lg shadow-brand-red/20` : 'border-black/5 dark:border-white/10'}`}>
            {isPopular && <div className={`absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1 text-sm font-semibold text-white rounded-full ${colorClasses.badge}`}>Most Popular</div>}
            
            <h3 className={`text-xl font-bold ${colorClasses.text}`}>{title}</h3>
            <p className="text-sm text-text-secondary dark:text-text-tertiary mt-1 flex-grow">{description}</p>
            
            <div className="my-6">
                <span className="text-5xl font-extrabold text-text-primary dark:text-white">${price.toFixed(2)}</span>
                <span className="text-lg font-medium text-text-secondary dark:text-text-tertiary">/month</span>
                {billingCycle === 'yearly' && plan !== Plan.FREE && (
                    <p className="text-sm text-text-secondary dark:text-text-tertiary mt-1">Billed annually</p>
                )}
            </div>

            <ul className="space-y-3 mb-8">
                {features.map((feature, i) => <Feature key={i}>{feature}</Feature>)}
            </ul>
            {renderButton()}
        </div>
    );
};

export const UpgradePage: React.FC<UpgradePageProps> = ({ onBack, currentPlan, currentUser, userData, onStartPurchase, onStartTrial, onManageSubscription, onGoToSettings }) => {
    const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');
    const [showTrialConfirm, setShowTrialConfirm] = useState(false);
    const [isCancelInfoModalOpen, setIsCancelInfoModalOpen] = useState(false);

    const isTrialAvailable = currentPlan === Plan.FREE && userData && !userData.hasUsedTrial;

    const handleStartTrialClick = () => {
        setShowTrialConfirm(true);
    };

    const handleConfirmTrial = () => {
        onStartTrial();
        setShowTrialConfirm(false);
    };

    const handleUpgradeClick = (plan: Plan) => {
        if (!currentUser?.email) {
            alert("Please sign in to upgrade your plan.");
            return;
        }

        if (plan === Plan.FREE) return;
        
        const planLinks = stripeLinks[plan as Plan.PRO | Plan.ULTIMATE];
        const url = planLinks[billingCycle];
        
        const finalUrl = `${url}?prefilled_email=${encodeURIComponent(currentUser.email)}`;
        onStartPurchase(plan, finalUrl);
    };

    const handleAttemptCancel = () => {
        setIsCancelInfoModalOpen(true);
    };
    
    const handleGoToSettings = () => {
        onGoToSettings();
        setIsCancelInfoModalOpen(false);
    };

    const plansData = [
        {
            plan: Plan.FREE,
            title: 'Free',
            price: { monthly: 0 },
            description: 'For casual users who want simplicity.',
            features: [
                'Store up to 10 clipboard items',
                'Copy and organize text easily',
                'Basic smart detection (links, emails, phone numbers)'
            ],
            colorClasses: { border: '', text: 'text-text-primary dark:text-card-white', button: 'bg-gray-500', bg: '', badge: '' },
        },
        {
            plan: Plan.PRO,
            title: 'Pro',
            price: { monthly: 2.99, yearly: 29.99 },
            description: 'For everyday productivity and convenience.',
            features: [
                'Everything in Free, plus:',
                'Cross-device sync (up to 2 devices)',
                'Camera text scanning (OCR)',
                'Expanded history — up to 100 items',
                'Faster cloud sync speeds'
            ],
            isPopular: true,
            colorClasses: { border: 'border-brand-red', text: 'text-brand-red', button: 'bg-brand-red', bg: '', badge: 'bg-brand-red' },
        },
        {
            plan: Plan.ULTIMATE,
            title: 'Ultimate',
            price: { monthly: 7.99, yearly: 79.99 },
            description: 'For professionals who want AI-powered efficiency.',
            features: [
                'Everything in Pro, plus:',
                'Unlimited device sync',
                'AI text actions — summarize, extract, clean up',
                'Unlimited clipboard history',
                'Priority feature access'
            ],
            colorClasses: { border: 'border-amber-500', text: 'text-amber-500', button: 'bg-gradient-to-r from-amber-500 to-orange-500', bg: '', badge: 'bg-amber-500' },
        }
    ];

    const renderPlanSelection = () => (
        <>
            <div className="flex justify-center items-center mb-12 gap-4">
                <span className={`font-semibold transition-colors ${billingCycle === 'monthly' ? 'text-text-primary dark:text-white' : 'text-text-secondary'}`}>Monthly</span>
                <button 
                    onClick={() => setBillingCycle(p => p === 'monthly' ? 'yearly' : 'monthly')} 
                    className="relative inline-flex items-center h-7 rounded-full w-12 transition-colors bg-background-light dark:bg-dark-background"
                    aria-label={`Switch to ${billingCycle === 'monthly' ? 'yearly' : 'monthly'} billing`}
                >
                    <span className={`inline-block w-5 h-5 transform bg-white rounded-full transition-transform ${billingCycle === 'yearly' ? 'translate-x-6' : 'translate-x-1'}`} />
                </button>
                <span className={`font-semibold transition-colors ${billingCycle === 'yearly' ? 'text-text-primary dark:text-white' : 'text-text-secondary'}`}>Yearly</span>
                <span className="text-xs font-bold px-2 py-1 rounded-full bg-green-500/10 text-green-600 dark:text-green-400 dark:bg-green-500/20">SAVE 20%</span>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
               {plansData.map(p => {
                    const price = billingCycle === 'monthly' || !p.price.yearly ? p.price.monthly : p.price.yearly / 12;
                    return (
                        <PlanCard 
                            key={p.title}
                            {...p}
                            price={price}
                            billingCycle={billingCycle}
                            currentPlan={currentPlan}
                            isTrialAvailable={isTrialAvailable}
                            onStartTrialClick={handleStartTrialClick}
                            onUpgradeClick={handleUpgradeClick}
                            onManageSubscription={handleAttemptCancel}
                        />
                    );
               })}
            </div>
        </>
    );

    return (
        <>
            <div className="flex flex-col h-full">
                <header className="flex-shrink-0 sticky top-0 bg-background-light/80 dark:bg-dark-background/80 backdrop-blur-sm z-10 px-4 py-4 border-b border-black/5 dark:border-white/10">
                    <div className="flex items-center gap-4 max-w-6xl mx-auto">
                        <button onClick={onBack} className="p-2 -ml-2 rounded-full hover:bg-black/5 dark:hover:bg-white/5 transition">
                            <ArrowLeftIcon className="w-6 h-6 text-text-primary dark:text-white" />
                        </button>
                        <div>
                            <h1 className="text-2xl font-bold text-text-primary dark:text-white">Clipboard AI Plans</h1>
                            <p className="text-text-secondary dark:text-text-tertiary">Your clipboard, everywhere — smarter, faster, and synced.</p>
                        </div>
                    </div>
                </header>
                
                <main className="flex-grow overflow-y-auto">
                     <div className="container mx-auto px-4 py-8 max-w-6xl">
                        {renderPlanSelection()}
                    </div>
                </main>
            </div>
            <ConfirmationModal
                isOpen={showTrialConfirm}
                onClose={() => setShowTrialConfirm(false)}
                onConfirm={handleConfirmTrial}
                title="Start Free Trial"
                message="Start your free 7-day Pro trial? No credit card required. You'll get access to all Pro features instantly."
                confirmText="Start Trial"
                confirmButtonClass="bg-blue-600 hover:bg-blue-700"
            />
            <ConfirmationModal
                isOpen={isCancelInfoModalOpen}
                onClose={() => setIsCancelInfoModalOpen(false)}
                onConfirm={handleGoToSettings}
                title="Cancel Subscription"
                message="To manage or cancel your current plan, please go to Settings and click the 'Manage' button."
                confirmText="Go to Settings"
                cancelText="Dismiss"
            />
        </>
    );
};
