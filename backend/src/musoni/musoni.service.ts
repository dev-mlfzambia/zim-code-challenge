import { Injectable } from '@nestjs/common';
import axios from 'axios';

@Injectable()
export class MusoniService {

    async createClient(clientData) {

        const response = await axios.post(
            'https://musoni-api-url/clients',
            clientData,
            {
                headers: {
                    Authorization: 'Bearer YOUR_TOKEN'
                }
            }
        )

        return response.data

    }

}
