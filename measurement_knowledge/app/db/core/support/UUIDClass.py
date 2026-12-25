import uuid


class UUIDClass():

    def __init__(self):
        # Справочники
        self.unitsIDList = []
        self.partTypesIDList = []
        self.parameterTypesIDList = []
        self.dataSourcesIDList = []

        # Детали и их параметры
        self.partsIDList = []
        self.partParametersIDList = []

        # Средства измерений
        self.deviceCategoriesIDList = []
        self.measurementMethodsIDList = []
        self.measuringDevicesIDList = []
        self.deviceCapabilitiesIDList = []

        # База знаний
        self.knowledgeRulesIDList = []
        self.ruleConditionsIDList = []
        self.ruleRecommendationsIDList = []

        # Учебные задания и попытки
        self.labTasksIDList = []
        self.taskRequirementsIDList = []
        self.usersIDList = []
        self.studentAttemptsIDList = []
        self.attemptAnswersIDList = []
        self.attemptRecommendationsIDList = []

    @staticmethod
    def geterateUUIDWithout_():
        #Генерация ключа
        myuuid = uuid.uuid4()
        myuuid_str = str(myuuid)
        # Избавление от "-"
        myuuid_str_ = myuuid_str.replace('-', '')
        return myuuid_str_
