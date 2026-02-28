// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract Agent {
    enum Role { MAYOR, ENERGY, POLICE, CITIZEN }
    enum ActionType { TAX_CHANGE, ENERGY_UPDATE, PATROL, TRADE, EMERGENCY, TRANSFER }
    
    struct Action {
        ActionType actionType;
        string data;
        uint256 timestamp;
        uint256 value;
    }
    
    string public name;
    Role public role;
    address public factory;
    address public owner;
    bool public isActive;
    
    Action[] public actionLog;
    
    event ActionExecuted(address indexed agent, ActionType actionType, string data, uint256 value, uint256 timestamp);
    event FundsReceived(address indexed from, uint256 amount);
    event FundsWithdrawn(address indexed to, uint256 amount);
    
    modifier onlyOwner() {
        require(msg.sender == owner || msg.sender == factory, "Not authorized");
        _;
    }
    
    modifier onlyActive() {
        require(isActive, "Agent is deactivated");
        _;
    }
    
    constructor(string memory _name, Role _role, address _owner) {
        name = _name;
        role = _role;
        owner = _owner;
        factory = msg.sender;
        isActive = true;
    }
    
    receive() external payable {
        emit FundsReceived(msg.sender, msg.value);
    }
    
    function executeAction(ActionType _actionType, string calldata _data) external onlyOwner onlyActive payable {
        Action memory action = Action({
            actionType: _actionType,
            data: _data,
            timestamp: block.timestamp,
            value: msg.value
        });
        
        actionLog.push(action);
        emit ActionExecuted(address(this), _actionType, _data, msg.value, block.timestamp);
    }
    
    function transferFunds(address payable _to, uint256 _amount) external onlyOwner onlyActive {
        require(address(this).balance >= _amount, "Insufficient balance");
        _to.transfer(_amount);
        
        Action memory action = Action({
            actionType: ActionType.TRANSFER,
            data: "Fund transfer",
            timestamp: block.timestamp,
            value: _amount
        });
        actionLog.push(action);
        
        emit FundsWithdrawn(_to, _amount);
    }
    
    function getActionCount() external view returns (uint256) {
        return actionLog.length;
    }
    
    function getLastActions(uint256 _count) external view returns (Action[] memory) {
        uint256 len = actionLog.length;
        if (_count > len) _count = len;
        
        Action[] memory actions = new Action[](_count);
        for (uint256 i = 0; i < _count; i++) {
            actions[i] = actionLog[len - _count + i];
        }
        return actions;
    }
    
    function getBalance() external view returns (uint256) {
        return address(this).balance;
    }
    
    function deactivate() external onlyOwner {
        isActive = false;
    }
    
    function activate() external onlyOwner {
        isActive = true;
    }
}
