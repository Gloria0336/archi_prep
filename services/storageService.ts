import { SubjectType } from "../types";

export const APP_PREFIX = 'archiprep_';

// Collection Names
export const COLLECTIONS = {
    NOTES: 'notes',
    PORTFOLIO: 'portfolio',
    DESIGN_CASES: 'design_cases',
    QUIZ_QUESTIONS: 'quiz_questions',
    RESOURCES: 'resources'
};

// Generic DB Helpers
const getCollectionKey = (collection: string, subject?: SubjectType) => {
    if (subject) {
        return `${APP_PREFIX}${collection}_${subject}`;
    }
    return `${APP_PREFIX}${collection}`;
};

export const db = {
    getAll: <T>(collection: string, subject?: SubjectType): T[] => {
        const key = getCollectionKey(collection, subject);
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : [];
    },

    add: <T extends { id?: string }>(collection: string, item: T, subject?: SubjectType): T => {
        const items = db.getAll<T>(collection, subject);
        const newItem = { ...item, id: item.id || Math.random().toString(36).substr(2, 9) };
        items.unshift(newItem); // Add to top
        localStorage.setItem(getCollectionKey(collection, subject), JSON.stringify(items));
        return newItem;
    },

    update: <T extends { id?: string }>(collection: string, item: T, subject?: SubjectType): void => {
        if (!item.id) return;
        const items = db.getAll<T>(collection, subject);
        const updatedItems = items.map(i => i.id === item.id ? item : i);
        localStorage.setItem(getCollectionKey(collection, subject), JSON.stringify(updatedItems));
    },

    delete: <T extends { id?: string }>(collection: string, id: string, subject?: SubjectType): void => {
        const items = db.getAll<T>(collection, subject);
        const filteredItems = items.filter(i => i.id !== id);
        localStorage.setItem(getCollectionKey(collection, subject), JSON.stringify(filteredItems));
    }
};

// Cloud Sync Helpers
export const getBackupData = () => {
    const data: Record<string, any> = {};
    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith(APP_PREFIX)) {
             data[key] = localStorage.getItem(key);
        }
    }
    return JSON.stringify(data);
}

export const restoreBackupData = (jsonString: string) => {
    try {
        const data = JSON.parse(jsonString);
        let count = 0;
        Object.keys(data).forEach(key => {
            if(key.startsWith(APP_PREFIX)) {
                localStorage.setItem(key, data[key]);
                count++;
            }
        });
        return count;
    } catch(e) {
        console.error("Restoration failed", e);
        return 0;
    }
}