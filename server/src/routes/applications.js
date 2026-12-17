const router = require('express').Router();
const c = require('../controllers/applicationController');
const validateId = require('../middleware/validateId');

router.get('/', c.list);
router.get('/stats', c.stats); // must be declared before '/:id'
router.post('/', c.create);
router.get('/:id', validateId, c.get);
router.put('/:id', validateId, c.update);
router.delete('/:id', validateId, c.remove);

module.exports = router;
