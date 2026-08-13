export const STORAGE_KEYS = {
	currentUser: 'canteenUser',
	registeredUsers: 'registeredUsers',
	userCredentials: 'userCredentials',
	orders: 'orders',
	menu: 'canteenMenu',
	orderSequence: 'orderSequence',
	tokenSequence: 'tokenSequence'
}

export const normalizeEmail = (email = '') => email.trim().toLowerCase()

export const readStorage = (key, fallbackValue) => {
	if (typeof window === 'undefined') {
		return fallbackValue
	}

	try {
		const rawValue = window.localStorage.getItem(key)
		if (rawValue === null) {
			return fallbackValue
		}

		return JSON.parse(rawValue)
	} catch {
		return fallbackValue
	}
}

export const writeStorage = (key, value) => {
	if (typeof window === 'undefined') {
		return value
	}

	window.localStorage.setItem(key, JSON.stringify(value))
	return value
}

export const removeStorage = (key) => {
	if (typeof window === 'undefined') {
		return
	}

	window.localStorage.removeItem(key)
}

const getFoodInitial = (items = []) => {
	const firstName = String(items?.[0]?.name || '').trim()
	const alpha = firstName.match(/[A-Za-z]/)
	return (alpha?.[0] || 'X').toUpperCase()
}

export const normalizeOrderSequenceData = (orders = []) => {
	if (!Array.isArray(orders)) {
		return { normalizedOrders: [], changed: false }
	}

	let changed = false

	const normalizedOrders = orders.map((order, index) => {
		const sequence = index + 1
		const expectedOrderId = `ORD-${sequence}`
		const expectedToken = `${sequence}${getFoodInitial(order?.items)}`

		if (order?.id === expectedOrderId && order?.tokenNumber === expectedToken) {
			return order
		}

		changed = true

		return {
			...order,
			id: expectedOrderId,
			tokenNumber: expectedToken,
		}
	})

	return { normalizedOrders, changed }
}