const express = require('express');
const router = express.Router();
const logger = require('../utils/logger');

// Middleware для отримання менеджера квантових профілів з app.locals
router.use((req, res, next) => {
    req.quantumManager = req.app.locals.quantumProfileManager;
    if (!req.quantumManager) {
        return res.status(500).json({ error: 'Quantum Profile Manager not available' });
    }
    next();
});

// Створення квантового профілю
router.post('/create', async (req, res) => {
    try {
        const profileData = req.body;
        
        if (!profileData.name) {
            return res.status(400).json({ error: 'Profile name is required' });
        }

        const quantumProfile = await req.quantumManager.createQuantumProfile(profileData);
        
        res.json({
            success: true,
            quantumProfile,
            message: `Quantum profile "${profileData.name}" created successfully`
        });

    } catch (error) {
        logger.error('Failed to create quantum profile:', error);
        res.status(500).json({ 
            error: 'Failed to create quantum profile',
            details: error.message 
        });
    }
});

// Отримання всіх квантових профілів
router.get('/all', async (req, res) => {
    try {
        const profiles = await req.quantumManager.getAllQuantumProfiles();
        const stats = await req.quantumManager.getQuantumProfilesStats();
        
        res.json({
            success: true,
            profiles,
            stats
        });

    } catch (error) {
        logger.error('Failed to get quantum profiles:', error);
        res.status(500).json({ 
            error: 'Failed to get quantum profiles',
            details: error.message 
        });
    }
});

// Отримання квантового профілю за ID
router.get('/:quantumId', async (req, res) => {
    try {
        const { quantumId } = req.params;
        const quantumProfile = await req.quantumManager.getQuantumProfile(quantumId);
        
        res.json({
            success: true,
            quantumProfile
        });

    } catch (error) {
        logger.error('Failed to get quantum profile:', error);
        res.status(404).json({ 
            error: 'Quantum profile not found',
            details: error.message 
        });
    }
});

// Активація квантового профілю
router.post('/:quantumId/activate', async (req, res) => {
    try {
        const { quantumId } = req.params;
        const quantumProfile = await req.quantumManager.activateQuantumProfile(quantumId);
        
        res.json({
            success: true,
            quantumProfile,
            message: `Quantum profile "${quantumProfile.name}" activated successfully`
        });

    } catch (error) {
        logger.error('Failed to activate quantum profile:', error);
        res.status(500).json({ 
            error: 'Failed to activate quantum profile',
            details: error.message 
        });
    }
});

// Деактивація квантового профілю
router.post('/:quantumId/deactivate', async (req, res) => {
    try {
        const { quantumId } = req.params;
        await req.quantumManager.deactivateQuantumProfile(quantumId);
        
        res.json({
            success: true,
            message: `Quantum profile deactivated successfully`
        });

    } catch (error) {
        logger.error('Failed to deactivate quantum profile:', error);
        res.status(500).json({ 
            error: 'Failed to deactivate quantum profile',
            details: error.message 
        });
    }
});

// Використання квантового профілю для дії
router.post('/:quantumId/use', async (req, res) => {
    try {
        const { quantumId } = req.params;
        const { action, params } = req.body;
        
        if (!action) {
            return res.status(400).json({ error: 'Action is required' });
        }

        const result = await req.quantumManager.useQuantumProfile(quantumId, action, params);
        
        res.json({
            success: true,
            result,
            message: `Action "${action}" executed successfully`
        });

    } catch (error) {
        logger.error('Failed to use quantum profile:', error);
        res.status(500).json({ 
            error: 'Failed to use quantum profile',
            details: error.message 
        });
    }
});

// Оновлення квантового профілю
router.put('/:quantumId', async (req, res) => {
    try {
        const { quantumId } = req.params;
        const updateData = req.body;
        
        await req.quantumManager.updateQuantumProfile(quantumId, updateData);
        
        res.json({
            success: true,
            message: `Quantum profile updated successfully`
        });

    } catch (error) {
        logger.error('Failed to update quantum profile:', error);
        res.status(500).json({ 
            error: 'Failed to update quantum profile',
            details: error.message 
        });
    }
});

// Видалення квантового профілю
router.delete('/:quantumId', async (req, res) => {
    try {
        const { quantumId } = req.params;
        await req.quantumManager.deleteQuantumProfile(quantumId);
        
        res.json({
            success: true,
            message: `Quantum profile deleted successfully`
        });

    } catch (error) {
        logger.error('Failed to delete quantum profile:', error);
        res.status(500).json({ 
            error: 'Failed to delete quantum profile',
            details: error.message 
        });
    }
});

// Масове створення квантових профілів
router.post('/bulk/create', async (req, res) => {
    try {
        const { profiles } = req.body;
        
        if (!Array.isArray(profiles) || profiles.length === 0) {
            return res.status(400).json({ error: 'Profiles array is required' });
        }

        const results = await req.quantumManager.createBulkQuantumProfiles(profiles);
        
        const successCount = results.filter(r => r.success).length;
        const errorCount = results.filter(r => !r.success).length;
        
        res.json({
            success: true,
            results,
            summary: {
                total: profiles.length,
                success: successCount,
                errors: errorCount
            },
            message: `Created ${successCount} quantum profiles, ${errorCount} failed`
        });

    } catch (error) {
        logger.error('Failed to create bulk quantum profiles:', error);
        res.status(500).json({ 
            error: 'Failed to create bulk quantum profiles',
            details: error.message 
        });
    }
});

// Закриття всіх активних квантових профілів
router.post('/close-all', async (req, res) => {
    try {
        await req.quantumManager.closeAllQuantumProfiles();
        
        res.json({
            success: true,
            message: 'All quantum profiles closed successfully'
        });

    } catch (error) {
        logger.error('Failed to close all quantum profiles:', error);
        res.status(500).json({ 
            error: 'Failed to close all quantum profiles',
            details: error.message 
        });
    }
});

// Отримання статистики
router.get('/stats/overview', async (req, res) => {
    try {
        const stats = await req.quantumManager.getQuantumProfilesStats();
        
        res.json({
            success: true,
            stats
        });

    } catch (error) {
        logger.error('Failed to get quantum profiles stats:', error);
        res.status(500).json({ 
            error: 'Failed to get quantum profiles stats',
            details: error.message 
        });
    }
});

// Отримання активних квантових профілів
router.get('/active/list', async (req, res) => {
    try {
        const allProfiles = await req.quantumManager.getAllQuantumProfiles();
        const activeProfiles = allProfiles.filter(p => p.isActive);
        
        res.json({
            success: true,
            activeProfiles,
            count: activeProfiles.length
        });

    } catch (error) {
        logger.error('Failed to get active quantum profiles:', error);
        res.status(500).json({ 
            error: 'Failed to get active quantum profiles',
            details: error.message 
        });
    }
});

// Експорт квантового профілю
router.get('/:quantumId/export', async (req, res) => {
    try {
        const { quantumId } = req.params;
        const quantumProfile = await req.quantumManager.getQuantumProfile(quantumId);
        
        // Створення експортованих даних
        const exportData = {
            quantumProfile: {
                id: quantumProfile.id,
                name: quantumProfile.name,
                type: quantumProfile.type,
                settings: quantumProfile.settings,
                createdAt: quantumProfile.createdAt
            },
            profile: quantumProfile.profile,
            exportDate: new Date().toISOString(),
            version: '1.0'
        };
        
        res.json({
            success: true,
            exportData
        });

    } catch (error) {
        logger.error('Failed to export quantum profile:', error);
        res.status(500).json({ 
            error: 'Failed to export quantum profile',
            details: error.message 
        });
    }
});

// Імпорт квантового профілю
router.post('/import', async (req, res) => {
    try {
        const { exportData } = req.body;
        
        if (!exportData || !exportData.profile) {
            return res.status(400).json({ error: 'Invalid export data' });
        }

        // Створення нового квантового профілю з імпортованими даними
        const profileData = {
            name: exportData.quantumProfile.name,
            type: exportData.quantumProfile.type,
            ...exportData.profile,
            settings: exportData.quantumProfile.settings
        };

        const quantumProfile = await req.quantumManager.createQuantumProfile(profileData);
        
        res.json({
            success: true,
            quantumProfile,
            message: `Quantum profile "${profileData.name}" imported successfully`
        });

    } catch (error) {
        logger.error('Failed to import quantum profile:', error);
        res.status(500).json({ 
            error: 'Failed to import quantum profile',
            details: error.message 
        });
    }
});

module.exports = router; 