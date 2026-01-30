const cds = require('@sap/cds');
const { SELECT } = require('@sap/cds/lib/ql/cds-ql');

module.exports = async (srv) => {
    const GenAI = await cds.connect.to('Gen_AI');

    const { Employee } = srv.entities;

    srv.on('READ', 'Employee', async (req) => {



        const query = cds.ql`SELECT from employee`;

        const tx = cds.transaction();
        try {
            const result = await tx.run(query);
            await tx.commit();
            console.log('Employee Record:', result);
            return result;
        }
        catch (e) {

            await tx.rollback();
            console.error('Error:', e);
            throw e;

        }

    });


    function computeRisk(startDate, endDate, reason) {
        const days = (new Date(endDate) - new Date(startDate)) / (1000 * 60 * 60 * 24) + 1;
        const short = (reason || '').trim().length < 10;
        if (days >= 10 || short) return 'High';
        if (days >= 5) return 'Medium';
        return 'Low';
    }


    srv.on('AnalyzeLeaveRequest', async (req) => {

        const { Employee, StartDate, EndDate, Reason } = req.data;
        console.log(Employee, StartDate, EndDate, Reason)

        const risk = computeRisk(StartDate, EndDate, Reason);
        // Send query and get response from AI Start //

        const payload = {
            "messages":
                [
                    { role: 'system', content: 'You are an HR assistant. Improve the leave reason.' },
                    {
                        role: 'user', content: `Employee: ${Employee}
Dates: ${StartDate} to ${EndDate}
Reason: "${Reason}"
Task: Suggest a more professional one-sentence reason suitable for HR records.` }
                ],
            "max_tokens": 500,
            "temperature": 0.0,
            "frequency_penalty": 0,
            "presence_penalty": 0,
            "stop": "null"
        }
        const mHeader = {
            "Content-Type": "application/json",
            "AI-Resource-Group": "default"
        }
        const url = '/v2/inference/deployments/d72e19aea6b2b634/chat/completions?api-version=2023-05-15';
        const response = await GenAI.send('POST', url, payload, mHeader);
        // console.log("GenAi Response : ", response.choices[0].message.content);
        // return response.choices[0].message.content


        const suggestion =
            response?.choices?.[0]?.message?.content ||
            'Request reason looks okay; consider adding project/backup details.';

        return { suggestion, risk };


        // Send query and get response from AI END //

    });
}