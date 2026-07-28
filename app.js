/* ==========================================================================
   TopServer — Interactive Web Logic & Calculation Engine
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    initCalculator();
    initUptimeBars();
    initFaqAccordion();
    initPaymentSelectors();
});

// State Management
const state = {
    cpu: 2,
    ram: 4,
    disk: 60,
    os: 'ubuntu',
    osName: 'Ubuntu 24.04 LTS',
    location: 'de',
    locationName: '🇩🇪 Германия (Франкфурт)',
    addonBackup: true,
    addonIp: false,
    billingCycle: 'monthly', // 'monthly' or 'yearly'
    currency: 'USD', // 'USD', 'EUR', 'RUB', 'KZT'
};

// Currency Exchange Rates
const currencyRates = {
    USD: { symbol: '$', rate: 1.0, suffix: '' },
    EUR: { symbol: '€', rate: 0.92, suffix: '' },
    RUB: { symbol: '₽', rate: 90.0, suffix: '' },
    KZT: { symbol: '₸', rate: 470.0, suffix: '' }
};

// Pricing Coefficients (in USD base)
const PRICING = {
    cpuPerUnit: 2.50,     // $2.5 per vCPU core
    ramPerGb: 1.25,        // $1.25 per GB DDR5
    diskPerGb: 0.04,       // $0.04 per GB NVMe
    backupPrice: 2.00,     // $2.00/mo
    extraIpPrice: 2.50     // $2.50/mo
};

/* ==========================================================================
   1. Calculator Engine
   ========================================================================== */
function initCalculator() {
    const cpuSlider = document.getElementById('cpuSlider');
    const ramSlider = document.getElementById('ramSlider');
    const diskSlider = document.getElementById('diskSlider');
    const addonBackup = document.getElementById('addonBackup');
    const addonIp = document.getElementById('addonIp');
    const currencySelect = document.getElementById('currencySelect');

    if (!cpuSlider) return;

    // Slider inputs
    cpuSlider.addEventListener('input', (e) => {
        state.cpu = parseInt(e.target.value);
        document.getElementById('cpuValueDisplay').textContent = `${state.cpu} ${getCoreDeclension(state.cpu)}`;
        updateCalculator();
    });

    ramSlider.addEventListener('input', (e) => {
        state.ram = parseInt(e.target.value);
        document.getElementById('ramValueDisplay').textContent = `${state.ram} GB`;
        updateCalculator();
    });

    diskSlider.addEventListener('input', (e) => {
        state.disk = parseInt(e.target.value);
        document.getElementById('diskValueDisplay').textContent = `${state.disk} GB NVMe`;
        updateCalculator();
    });

    // Addon checkboxes
    addonBackup?.addEventListener('change', (e) => {
        state.addonBackup = e.target.checked;
        updateCalculator();
    });

    addonIp?.addEventListener('change', (e) => {
        state.addonIp = e.target.checked;
        updateCalculator();
    });

    // OS Selectors
    document.querySelectorAll('.os-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.os-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            state.os = btn.dataset.os;
            state.osName = btn.querySelector('.os-name').textContent + ' ' + btn.querySelector('.os-ver').textContent;
            updateCalculator();
        });
    });

    // Location Selectors
    document.querySelectorAll('.loc-card').forEach(card => {
        card.addEventListener('click', () => {
            document.querySelectorAll('.loc-card').forEach(c => c.classList.remove('active'));
            card.classList.add('active');
            state.location = card.dataset.loc;
            const flag = card.querySelector('.flag').textContent;
            const country = card.querySelector('.loc-country').textContent;
            const city = card.querySelector('.loc-city').textContent;
            state.locationName = `${flag} ${country} (${city})`;
            updateCalculator();
        });
    });

    // Billing Cycle Buttons
    document.querySelectorAll('.cycle-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.cycle-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            state.billingCycle = btn.dataset.cycle;
            updateCalculator();
        });
    });

    // Currency Switcher
    currencySelect?.addEventListener('change', (e) => {
        state.currency = e.target.value;
        updateCalculator();
        updatePrebuiltTariffsCurrency();
    });

    // Initial calc run
    updateCalculator();
}

function updateCalculator() {
    // Calculate USD Base Monthly Price
    let baseUsdPrice = (state.cpu * PRICING.cpuPerUnit) + 
                       (state.ram * PRICING.ramPerGb) + 
                       (state.disk * PRICING.diskPerGb);

    if (state.addonBackup) baseUsdPrice += PRICING.backupPrice;
    if (state.addonIp) baseUsdPrice += PRICING.extraIpPrice;

    // Windows OS surcharge if applicable
    if (state.os === 'windows') {
        baseUsdPrice += 6.00;
    }

    // Annual Discount (-20%)
    if (state.billingCycle === 'yearly') {
        baseUsdPrice = baseUsdPrice * 0.8;
    }

    // Convert to selected Currency
    const curr = currencyRates[state.currency];
    const convertedMonthly = (baseUsdPrice * curr.rate).toFixed(curr.rate > 10 ? 0 : 2);
    const hourlyUsd = (baseUsdPrice / 720).toFixed(3);
    const convertedHourly = (hourlyUsd * curr.rate).toFixed(curr.rate > 10 ? 1 : 3);

    // Update Summary UI
    document.getElementById('sumCpu').textContent = `${state.cpu} vCPU (AMD EPYC™ 9004)`;
    document.getElementById('sumRam').textContent = `${state.ram} GB DDR5 ECC`;
    document.getElementById('sumDisk').textContent = `${state.disk} GB Enterprise NVMe`;
    document.getElementById('sumLoc').textContent = state.locationName;
    document.getElementById('sumOs').textContent = state.osName;

    // Price displays
    document.getElementById('calcCurrencySymbol').textContent = curr.symbol;
    document.getElementById('calcTotalPrice').textContent = convertedMonthly;
    document.getElementById('calcPeriod').textContent = state.billingCycle === 'yearly' ? '/мес (при оплате за год)' : '/мес';
    document.getElementById('calcHourlyPrice').textContent = `~${curr.symbol}${convertedHourly} / час`;
}

function getCoreDeclension(n) {
    if (n % 10 === 1 && n % 100 !== 11) return 'Ядро';
    if (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20)) return 'Ядра';
    return 'Ядер';
}

function updatePrebuiltTariffsCurrency() {
    const curr = currencyRates[state.currency];
    document.querySelectorAll('.tariff-card').forEach(card => {
        const valElem = card.querySelector('.t-val');
        const currElem = card.querySelector('.t-currency');
        if (valElem && currElem) {
            const baseUsd = parseFloat(valElem.dataset.baseUsd);
            const converted = (baseUsd * curr.rate).toFixed(curr.rate > 10 ? 0 : 0);
            valElem.textContent = converted;
            currElem.textContent = curr.symbol;
        }
    });
}

/* ==========================================================================
   2. Ping Tester Simulator
   ========================================================================== */
function startPingTest() {
    const btn = document.getElementById('runPingBtn');
    if (btn) btn.disabled = true;

    const locations = [
        { id: 'pingDE', base: 18 },
        { id: 'pingFI', base: 14 },
        { id: 'pingNL', base: 22 },
        { id: 'pingUS', base: 85 },
        { id: 'pingKZ', base: 5 }
    ];

    locations.forEach(loc => {
        const elem = document.getElementById(loc.id);
        if (elem) elem.textContent = 'Testing...';
    });

    setTimeout(() => {
        locations.forEach(loc => {
            const elem = document.getElementById(loc.id);
            if (elem) {
                // Add minor random fluctuation
                const randomPing = loc.base + Math.floor(Math.random() * 4) - 2;
                elem.textContent = `${Math.max(2, randomPing)} ms`;
                elem.style.color = '#00FF66';
            }
        });
        if (btn) btn.disabled = false;
    }, 900);
}

/* ==========================================================================
   3. Uptime Widget Bars Generator
   ========================================================================== */
function initUptimeBars() {
    const container = document.getElementById('uptimeBarsFlex');
    if (!container) return;

    container.innerHTML = '';
    // Generate 90 vertical green bars representing past 90 days uptime
    for (let i = 0; i < 90; i++) {
        const bar = document.createElement('div');
        bar.className = 'uptime-bar';
        bar.title = `День -${90 - i}: 100% Uptime (0 простоя)`;
        container.appendChild(bar);
    }
}

/* ==========================================================================
   4. FAQ Accordion Logic
   ========================================================================== */
function initFaqAccordion() {
    document.querySelectorAll('.faq-question').forEach(button => {
        button.addEventListener('click', () => {
            const faqItem = button.parentElement;
            const isActive = faqItem.classList.contains('active');

            // Close all items
            document.querySelectorAll('.faq-item').forEach(item => item.classList.remove('active'));

            // Toggle current if was not active
            if (!isActive) {
                faqItem.classList.add('active');
            }
        });
    });
}

/* ==========================================================================
   5. Payment Option Selectors
   ========================================================================== */
function initPaymentSelectors() {
    document.querySelectorAll('.pay-option').forEach(opt => {
        opt.addEventListener('click', () => {
            document.querySelectorAll('.pay-option').forEach(o => o.classList.remove('active'));
            opt.classList.add('active');
            const radio = opt.querySelector('input[type="radio"]');
            if (radio) radio.checked = true;
        });
    });
}

/* ==========================================================================
   6. Modal & Billing Registration Flow
   ========================================================================== */
function openBillingModal(context = null) {
    const modal = document.getElementById('billingModal');
    const preview = document.getElementById('modalConfigPreview');
    
    if (context === 'custom_config') {
        preview.style.display = 'block';
        const curr = currencyRates[state.currency];
        const baseUsdPrice = (state.cpu * PRICING.cpuPerUnit) + (state.ram * PRICING.ramPerGb) + (state.disk * PRICING.diskPerGb);
        const totalPrice = (baseUsdPrice * curr.rate).toFixed(curr.rate > 10 ? 0 : 2);
        
        document.getElementById('modalConfigDetails').textContent = `${state.cpu} vCPU / ${state.ram} GB RAM / ${state.disk} GB NVMe (${state.locationName})`;
        document.getElementById('modalConfigPrice').textContent = `${curr.symbol}${totalPrice} / мес`;
    } else if (context && context.name) {
        preview.style.display = 'block';
        document.getElementById('modalConfigDetails').textContent = `${context.name}: ${context.specs}`;
        document.getElementById('modalConfigPrice').textContent = `$${context.price} / мес`;
    } else {
        preview.style.display = 'none';
    }

    // Reset forms & states
    document.getElementById('authForm').style.display = 'block';
    document.getElementById('provisioningState').style.display = 'none';
    modal.classList.add('active');
}

function openOrderWithConfig() {
    openBillingModal('custom_config');
}

function orderPrebuilt(name, price, specs) {
    openBillingModal({ name, price, specs });
}

function closeBillingModal() {
    document.getElementById('billingModal').classList.remove('active');
}

// Simulated Automated Provisioning
function handleAuthSubmit(event) {
    event.preventDefault();
    const email = document.getElementById('emailInput').value;

    if (!email) return;

    const authForm = document.getElementById('authForm');
    const provisioningState = document.getElementById('provisioningState');
    const progressFill = document.getElementById('provProgressFill');
    const provStatusText = document.getElementById('provStatusText');
    const provSubText = document.getElementById('provSubText');

    authForm.style.display = 'none';
    provisioningState.style.display = 'block';

    let progress = 0;
    progressFill.style.width = '0%';

    const steps = [
        { pct: 20, main: "Создание учетной записи и генерация SSH-ключей...", sub: "Проверка баланса и антифрод система..." },
        { pct: 55, main: "Выделение ресурсов на узле AMD EPYC™...", sub: "Создание дискового тома PCIe 4.0 NVMe RAID-10..." },
        { pct: 85, main: "Разворачивание образу ОС...", sub: "Привязка IPv4 адреса и настройка L3/L4 DDoS Guard..." },
        { pct: 100, main: "Сервер успешно создан и активирован! 🎉", sub: "Перенаправляем в личный кабинет..." }
    ];

    let currentStep = 0;

    const interval = setInterval(() => {
        if (currentStep < steps.length) {
            const step = steps[currentStep];
            progressFill.style.width = step.pct + '%';
            provStatusText.textContent = step.main;
            provSubText.textContent = step.sub;
            currentStep++;
        } else {
            clearInterval(interval);
            setTimeout(() => {
                alert(`Успех!\nВы зарегистрированы под e-mail: ${email}.\nВаш сервер создан и активирован. Доступы отправлены на e-mail.`);
                closeBillingModal();
            }, 600);
        }
    }, 700);
}
