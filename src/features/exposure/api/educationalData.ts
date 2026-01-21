import { EducationalResponse } from './greeks';

export const MOCK_EDUCATIONAL_DATA: EducationalResponse = {
    glossary: [
        {
            term: "Exposición Gamma (GEX)",
            definition: "Mide cómo reaccionan los Creadores de Mercado al movimiento del precio. En este ejemplo, el precio actual es $500.",
            details: [
                "GEX Positivo (Barras Verdes en $510): Aquí los Makers compran cuando el precio baja y venden cuando sube. Esto amortigua la volatilidad. Actúan como un 'techo' estable.",
                "GEX Negativo (Barras Rojas en $490): Aquí los Makers venden cuando el precio baja (para cubrirse) y compran cuando sube. Esto acelera el movimiento. Actúan como 'gasolina' para la volatilidad."
            ]
        }
    ],
    charts: [
        {
            id: "net_gex",
            title: "Net GEX (Exposición Gamma)",
            description: "Mira las barras en el gráfico de arriba.",
            how_to_read: [
                "Barra Verde Gigante ($510): Resistencia. Si el precio llega aquí, los Makers venderán para frenarlo.",
                "Barra Roja Gigante ($490): Zona de Peligro. Si el precio cae aquí, los Makers venderán MÁS, empujándolo hacia abajo rápidamente.",
                "Zona $500: Terreno neutral."
            ],
            key_signals: [
                "Ruptura de $510: Si superamos esa barra verde, se fuerza un 'Squeeze' alcista.",
                "Pérdida de $490: Si caemos bajo esa barra roja, prepárate para una caída libre."
            ]
        },
        {
            id: "open_interest",
            title: "Open Interest (OI)",
            description: "Posicionamiento total.",
            how_to_read: [
                "Observa los picos en 490 y 510. Son las apuestas más grandes.",
                "Si ves que la barra de 510 crece, la resistencia se hace más fuerte."
            ],
            key_signals: [
                "Cambios: Si la barra de 510 desaparece y aparece en 520, el mercado espera una subida."
            ]
        },
        {
            id: "interval_map",
            title: "Mapa de Intervalos",
            description: "Zonas de congestión.",
            how_to_read: [
                "En este ejemplo, 490-510 es la zona de juego.",
                "Fuera de este rango hay poco volumen, el precio podría moverse rápido."
            ],
            key_signals: [
                "Salida de zona: Romper 510 o perder 490 inicia una tendencia."
            ]
        },
        {
            id: "max_pain_curve",
            title: "Curva de Max Pain",
            "description": "Encuentra el punto más bajo (El Valle).",
            how_to_read: [
                "En el gráfico, el punto más bajo es $500.",
                "Las paredes suben rápido hacia 490 y 510."
            ],
            key_signals: [
                "Convergencia: Esperamos que el precio termine la semana cerca de $500."
            ]
        },
        {
            id: "net_drift",
            title: "Net Drift",
            description: "Flujo de dinero en tiempo real.",
            how_to_read: [
                "Imagina que son las 2 PM. Si la línea verde cruza hacia arriba a la roja, es señal de compra.",
                "Si el precio sube pero las líneas de dinero bajan, es una trampa."
            ],
            key_signals: [
                "Cruce Dorado: Call Drift > Put Drift."
            ]
        }
    ],
    mock_data: {
        id: 99999,
        symbol: "EDU_SCENARIO",
        spot_price: 500.0,
        max_pain_strike: 500.0,
        total_net_gex: -46300.14129110458,
        created_at: new Date().toISOString(),
        strikes: [
            {
                strike: 480.0,
                net_gex: 34840.54774379707,
                total_gamma: 3.484054774379707,
                call_oi: 1000.0,
                put_oi: 1000.0
            },
            {
                strike: 485.0,
                net_gex: 20000.0,
                total_gamma: 2.0,
                call_oi: 1200.0,
                put_oi: 800.0
            },
            {
                strike: 490.0,
                net_gex: -800000.0, // Big Red Bar (Danger Zone)
                total_gamma: -80.0,
                call_oi: 2000.0,
                put_oi: 5000.0
            },
            {
                strike: 495.0,
                net_gex: -10000.0,
                total_gamma: -1.0,
                call_oi: 1500.0,
                put_oi: 1600.0
            },
            {
                strike: 500.0, // Neutral
                net_gex: 5000.0,
                total_gamma: 0.5,
                call_oi: 3000.0,
                put_oi: 3000.0
            },
            {
                strike: 505.0,
                net_gex: 20000.0,
                total_gamma: 2.0,
                call_oi: 2500.0,
                put_oi: 1000.0
            },
            {
                strike: 510.0,
                net_gex: 900000.0, // Big Green Bar (Resistance)
                total_gamma: 90.0,
                call_oi: 6000.0,
                put_oi: 1000.0
            },
            {
                strike: 515.0,
                net_gex: 40000.0,
                total_gamma: 4.0,
                call_oi: 2000.0,
                put_oi: 500.0
            },
            {
                strike: 520.0,
                net_gex: 10000.0,
                total_gamma: 1.0,
                call_oi: 1000.0,
                put_oi: 200.0
            }
        ],
        max_pain_data: [
            { strike: 480, cash_value: 5000000 },
            { strike: 490, cash_value: 3000000 },
            { strike: 500, cash_value: 1000000 }, // Max Pain (Valley)
            { strike: 510, cash_value: 3500000 },
            { strike: 520, cash_value: 6000000 }
        ]
    }
};
