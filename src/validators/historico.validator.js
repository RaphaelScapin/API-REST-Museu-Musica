const { body } = require('express-validator')
const { pool } = require('../config/database')

const validarHistorico = [
    body('id_agendamento')
        .exists({ checkFalsy: true })
        .withMessage('O id_agendamento é obrigatório')
        .bail()
        .isInt({ min: 1 })
        .withMessage('O id_agendamento deve ser um número inteiro positivo')
        .custom(async (idAgendamento) => {
            const [linhas] = await pool.query(
                'SELECT id_agendamento FROM agendamento WHERE id_agendamento = ? LIMIT 1',
                [idAgendamento]
            );

            if (linhas.length === 0) {
                throw new Error('O agendamento informado não existe');
            }
        })
        // 2) Não pode já ter histórico (UNIQUE)
        .custom(async (idAgendamento) => {
            const [linhas] = await pool.query(
                'SELECT id_historico FROM historico WHERE id_agendamento = ? LIMIT 1',
                [idAgendamento]
            );

            if (linhas.length > 0) {
                throw new Error('Esse agendamento já possui um registro no histórico');
            }
        }),

    body('data_visita')
        .optional({ nullable: true })
        .isISO8601({ strict: true, strictSeparator: true })
        .withMessage('A data_visita deve ser uma data válida no formato AAAA-MM-DD'),

    body('status')
        .optional({ nullable: true })
        .isString()
        .withMessage('O status deve ser um texto')
        .bail()
        .isIn(['Finalizado', 'Cancelado'])
        .withMessage('O status do histórico deve ser "Finalizado" ou "Cancelado"')
]

module.exports = { validarHistorico }