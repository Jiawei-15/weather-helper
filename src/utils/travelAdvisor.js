function getConditionText(condition) {
    return condition?.toLowerCase() || ''
}

function hasRain(condition) {
    return (
        condition.includes('rain') ||
        condition.includes('shower') ||
        condition.includes('drizzle')
    )
}

function hasSevereCondition(condition) {
    return (
        condition.includes('snow') ||
        condition.includes('fog') ||
        condition.includes('thunder')
    )
}

function addUnique(list, item) {
    if (!list.includes(item)) {
        list.push(item)
    }
}

export function buildTravelAdvice(weather) {
    if (!weather) {
        return {
            title: 'What should you prepare?',
            message:
                'Search for a city to get a practical travel suggestion based on the current weather.',
        }
    }

    const condition = getConditionText(weather.condition)
    const isRainy = hasRain(condition)
    const isSevere = hasSevereCondition(condition)
    const isWindy = weather.windSpeed >= 22
    const isCold = weather.temperature <= 8
    const isHot = weather.temperature >= 28

    if (isSevere) {
        return {
            title: 'Travel carefully today.',
            message:
                'The weather may reduce comfort or safety. Check local travel updates, leave earlier, and avoid unnecessary outdoor plans if conditions get worse.',
        }
    }

    if (isRainy && isWindy) {
        return {
            title: 'Bring waterproof gear.',
            message:
                'Rain and noticeable wind are expected. A waterproof jacket is more reliable than only using an umbrella, especially in open areas.',
        }
    }

    if (isRainy) {
        return {
            title: 'Prepare for rain.',
            message:
                'Rain or drizzle is expected. Bring an umbrella or waterproof jacket, and keep a backup plan for outdoor activities.',
        }
    }

    if (isCold && isWindy) {
        return {
            title: 'Dress warmer than the number suggests.',
            message:
                'The temperature is low and the wind may make it feel colder. Wear a warm outer layer if you will be outside for long.',
        }
    }

    if (isHot) {
        return {
            title: 'Watch heat and sun exposure.',
            message:
                'The temperature is high. Bring water, avoid staying under direct sun for too long, and check the UV index before long outdoor plans.',
        }
    }

    if (isWindy) {
        return {
            title: 'Expect noticeable wind.',
            message:
                'Travel should still be manageable, but open areas may feel colder or less comfortable. A light wind-resistant layer is useful.',
        }
    }

    return {
        title: 'Normal travel looks fine.',
        message:
            'The weather looks suitable for regular travel. Still check local updates if you are planning a long trip.',
    }
}

export function buildTravelReadiness(weather) {
    if (!weather) {
        return {
            score: 0,
            level: 'Unknown',
            warnings: ['No weather data available yet.'],
            checklist: [],
        }
    }

    let score = 100
    const warnings = []
    const checklist = []

    const condition = getConditionText(weather.condition)

    if (weather.temperature <= 0) {
        score -= 25
        warnings.push('Freezing temperature may affect outdoor travel.')
        addUnique(checklist, 'Winter jacket')
        addUnique(checklist, 'Gloves')
    } else if (weather.temperature <= 8) {
        score -= 12
        warnings.push('Cold weather. Dress warmer than usual.')
        addUnique(checklist, 'Warm jacket')
    } else if (weather.temperature >= 28) {
        score -= 15
        warnings.push('Hot weather. Avoid long exposure outside.')
        addUnique(checklist, 'Water bottle')
        addUnique(checklist, 'Sunglasses')
    } else {
        addUnique(checklist, 'Comfortable daily clothing')
    }

    if (weather.windSpeed >= 35) {
        score -= 25
        warnings.push('Strong wind may affect walking, driving, or outdoor plans.')
        addUnique(checklist, 'Windproof jacket')
    } else if (weather.windSpeed >= 22) {
        score -= 12
        warnings.push('Wind is noticeable. Open areas may feel colder.')
        addUnique(checklist, 'Wind-resistant layer')
    }

    if (weather.humidity >= 85) {
        score -= 8
        warnings.push('High humidity may make the weather feel damp.')
    }

    if (weather.uvIndex >= 7) {
        score -= 10
        warnings.push('High UV level. Skin and eye protection recommended.')
        addUnique(checklist, 'Sunscreen')
        addUnique(checklist, 'Sunglasses')
    }

    if (hasRain(condition)) {
        score -= 18
        warnings.push('Rain is expected. Outdoor plans need a backup.')
        addUnique(checklist, 'Umbrella')
        addUnique(checklist, 'Waterproof shoes')
    }

    if (hasSevereCondition(condition)) {
        score -= 20
        warnings.push('Weather may reduce visibility or safety.')
        addUnique(checklist, 'Check local travel alerts')
    }

    score = Math.max(0, Math.min(100, score))

    let level = 'Excellent'

    if (score < 40) {
        level = 'Risky'
    } else if (score < 70) {
        level = 'Manageable'
    } else if (score < 85) {
        level = 'Good'
    }

    return {
        score,
        level,
        warnings:
            warnings.length > 0
                ? warnings
                : ['Weather looks suitable for normal travel.'],
        checklist:
            checklist.length > 0
                ? checklist
                : ['Normal daily essentials'],
    }
}