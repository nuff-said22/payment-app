import { ethers } from 'ethers';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import Payment from './models/Payment';

dotenv.config();

const STABLECOIN_ADDRESS = '0x20c0000000000000000000000000000000000000';
const RECIPIENT_ADDRESS = process.env.RECIPIENT_ADDRESS;

const TIP20_ABI = [
  'event Transfer(address indexed from, address indexed to, uint256 value)',
  'event TransferWithMemo(address indexed from, address indexed to, uint256 value, bytes32 memo)',
  'function decimals() view returns (uint8)'
];

export async function startEventListener() {
  const provider = new ethers.WebSocketProvider(process.env.WS_URL!);
  const contract = new ethers.Contract(STABLECOIN_ADDRESS, TIP20_ABI, provider);

  // Listen for standard Transfer to recipient
  contract.on(contract.filters.Transfer(null, RECIPIENT_ADDRESS), async (from, to, value, event) => {
    try {
      const block = await provider.getBlock(event.blockNumber);
      const timestamp = new Date(block!.timestamp * 1000);
      const amount = ethers.formatUnits(value, 18);  // 6 decimals for pathUSD

      // Check if there's a memo in the transaction logs (optional: parse logs for TransferWithMemo)
      let memo = '';
      const receipt = await provider.getTransactionReceipt(event.transactionHash);
      const memoLog = receipt.logs.find(log => log.topics[0] === ethers.id('TransferWithMemo(address,address,uint256,bytes32)'));
      if (memoLog) {
        const iface = new ethers.Interface(TIP20_ABI);
        const decoded = iface.decodeEventLog('TransferWithMemo', memoLog.data, memoLog.topics);
        memo = ethers.decodeBytes32String(decoded.memo);
      }

      await new Payment({ sender: from, recipient: to, amount, memo, timestamp }).save();
      console.log(`Stored payment: ${amount} from ${from} with memo '${memo}'`);
    } catch (error) {
      console.error('Error storing payment:', error);
    }
  });

  // Also listen for TransferWithMemo directly
  contract.on(contract.filters.TransferWithMemo(null, RECIPIENT_ADDRESS), async (from, to, value, memoBytes, event) => {
    try {
      const block = await provider.getBlock(event.blockNumber);
      const timestamp = new Date(block!.timestamp * 1000);
      const amount = ethers.formatUnits(value, 6);
      const memo = ethers.decodeBytes32String(memoBytes);

      await new Payment({ sender: from, recipient: to, amount, memo, timestamp }).save();
      console.log(`Stored payment with memo: ${amount} from ${from}`);
    } catch (error) {
      console.error('Error storing payment with memo:', error);
    }
  });

  console.log('Event listener started for recipient:', RECIPIENT_ADDRESS);
}
